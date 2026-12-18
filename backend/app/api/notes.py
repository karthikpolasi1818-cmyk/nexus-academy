import logging

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import or_
from sqlalchemy.dialects.postgresql import insert

from app.core.database import get_db
from app.models.notes import PersonalCourseNote as CourseNote
from app.api.ultimate import user, limit
from app.services.ai_provider import generate_ai

router = APIRouter(
    prefix="/api/v1/notes",
    tags=["Knowledge Library"]
)

logger = logging.getLogger(__name__)

class NotesRequest(BaseModel):
    subject: str = Field(min_length=1, max_length=250)
    chapter: str = Field(min_length=1, max_length=250)
    level: str = "Absolute Beginner"
    language: str = "English"

@router.get("")
@router.get("/")
def list_notes(
    search: str = "",
    db: Session = Depends(get_db),
    u=Depends(user)
):

    query = db.query(CourseNote).filter_by(owner=str(u["id"]))

    if search:
        query = query.filter(
            or_(
                CourseNote.subject.ilike(f"%{search}%"),
                CourseNote.chapter.ilike(f"%{search}%")
            )
        )

    notes = query.order_by(
        CourseNote.id.desc()
    ).limit(100).all()

    return [
        {
            "id": n.id,
            "subject": n.subject,
            "chapter": n.chapter,
            "level": n.level,
            "language": n.language,
            "model": n.model
        }
        for n in notes
    ]

@router.get("/{note_id}")
def get_note(
    note_id: int,
    db: Session = Depends(get_db),
    u=Depends(user)
):

    note = db.query(CourseNote).filter_by(
        id=note_id, owner=str(u["id"])
    ).first()

    if not note:
        raise HTTPException(404, "Notes not found")

    return {
        "id": note.id,
        "subject": note.subject,
        "chapter": note.chapter,
        "level": note.level,
        "language": note.language,
        "content": note.content,
        "model": note.model
    }

@router.post("/generate")
async def generate_notes(
    request: NotesRequest,
    db: Session = Depends(get_db),
    u=Depends(user)
):

    subject = request.subject.strip().lower()
    chapter = request.chapter.strip().lower()
    level = request.level.strip()
    language = request.language.strip().lower()

    filters = {
        "owner": str(u["id"]),
        "subject": subject,
        "chapter": chapter,
        "level": level,
        "language": language
    }

    existing = db.query(CourseNote).filter_by(
        **filters
    ).first()

    if existing:

        return {
            "id": existing.id,
            "cached": True,
            "content": existing.content,
            "model": existing.model
        }

    db.rollback()
    limit("ai:"+str(u["id"]),4)

    prompt = f"""
Write comprehensive educational chapter notes.

Subject: {subject}
Chapter: {chapter}
Student level: {level}
Language: {language}

Use clean Markdown formatting.

Include:

1. Introduction
2. Learning objectives
3. Fundamental concepts
4. Detailed explanations
5. Important terminology
6. Formulas where applicable
7. Worked examples
8. Real-world applications
9. Code examples where applicable
10. Common mistakes
11. Practical exercises
12. Interview or revision questions
13. Chapter summary

Aim for approximately 800 to 1200 words.
Adapt the content to the student's level.
Prioritize accuracy.
Avoid fabricated references.
"""

    try:

        result = await generate_ai(
            prompt=prompt,
            system="You are an expert professor and textbook author.",
            max_tokens=4096
        )

        content = result["text"]

        if len(content.strip()) < 100:
            raise RuntimeError("Incomplete notes")

        finish = result.get("finish_reason", "").upper()

        if "MAX_TOKENS" in finish or "LENGTH" in finish:
            raise RuntimeError("Notes exceeded output limit")

        statement = insert(CourseNote).values(
            **filters,
            content=content,
            model=result["model"]
        ).on_conflict_do_nothing(
            index_elements=[
                "owner",
                "subject",
                "level",
                "chapter",
                "language"
            ]
        )

        db.execute(statement)
        db.commit()

        saved = db.query(CourseNote).filter_by(
            **filters
        ).first()

        return {
            "id": saved.id,
            "cached": False,
            "content": saved.content,
            "model": saved.model,
            "provider": result["provider"],
            "duration_seconds": result["duration_seconds"]
        }

    except Exception as e:

        db.rollback()

        logger.error(
            "Notes generation failed: %s",
            type(e).__name__
        )

        raise HTTPException(
            503,
            "Notes generation failed. Check backend logs."
        ) from e
