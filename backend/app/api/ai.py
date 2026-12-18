import os
import logging

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from app.services.ai_provider import generate_ai

from app.api.ultimate import user, limit

router = APIRouter(
    prefix="/api/v1/ai",
    tags=["AI Professor"]
)

logger = logging.getLogger(__name__)


class TutorRequest(BaseModel):

    question: str = Field(min_length=1, max_length=8000)
    subject: str = "General Education"
    level: str = "Absolute Beginner"
    language: str = "English"


@router.get("/status")
def status():

    return {
        "provider": "gemini",
        "model": os.getenv("GEMINI_MODEL"),
        "gemini_configured": bool(os.getenv("GEMINI_API_KEY"))
    }


@router.post("/tutor")
async def tutor(request: TutorRequest, u=Depends(user)):
    limit("ai:"+str(u["id"]),4)

    try:

        result = await generate_ai(
            prompt=request.question,
            system=f"""
You are the NEXUS ACADEMY AI Professor.

Subject: {request.subject}
Level: {request.level}
Language: {request.language}

Explain clearly and accurately.
Include practical examples.
Use Markdown.
Avoid unnecessary repetition.
""",
            max_tokens=2048
        )

        return {
            "answer": result["text"],
            "provider": result["provider"],
            "model": result["model"],
            "duration_seconds": result["duration_seconds"]
        }

    except Exception as e:

        key = os.getenv("GEMINI_API_KEY")

        message = str(e)

        if key:
            message = message.replace(key, "[REDACTED]")

        logger.error("Gemini error: %s", message)

        raise HTTPException(
            status_code=503,
            detail="Gemini request failed. Check backend logs."
        ) from e
