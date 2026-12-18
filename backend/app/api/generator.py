import logging

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from app.services.ai_provider import generate_ai

from app.api.ultimate import user, limit

router = APIRouter(
    prefix="/api/v1/generator",
    tags=["Course Generator"]
)

logger = logging.getLogger(__name__)

class CourseRequest(BaseModel):
    subject: str
    current_level: str = "Absolute Beginner"
    target_level: str = "Advanced"
    days: int = Field(default=30, ge=1, le=365)
    hours_per_day: float = Field(default=2, gt=0, le=24)
    language: str = "English"
    goal: str = "Professional skills"

class CourseModule(BaseModel):
    title: str
    topics: list[str]
    exercise: str

class GeneratedCourse(BaseModel):
    title: str
    description: str
    prerequisites: list[str]
    modules: list[CourseModule]
    projects: list[str]

@router.post("/course")
async def generate_course(request: CourseRequest, u=Depends(user)):
    limit("ai:"+str(u["id"]),4)

    prompt = f"""
Create a structured educational course.

Subject: {request.subject}
Current level: {request.current_level}
Target level: {request.target_level}
Days: {request.days}
Hours per day: {request.hours_per_day}
Language: {request.language}
Goal: {request.goal}

Create 6 to 10 relevant modules.
Include practical exercises and projects.
Make the curriculum realistic for the available time.

Return JSON only with this structure:

{{
    "title": "Course title",
    "description": "Course description",
    "prerequisites": ["Prerequisite"],
    "modules": [
        {{
            "title": "Module title",
            "topics": ["Topic 1", "Topic 2"],
            "exercise": "Practical exercise"
        }}
    ],
    "projects": ["Project 1", "Project 2"]
}}
"""

    try:

        result = await generate_ai(
            prompt=prompt,
            system="You are an expert curriculum designer.",
            max_tokens=4096,
            json_mode=True
        )

        course = GeneratedCourse.model_validate_json(
            result["text"]
        )

        return {
            "status": "generated",
            "content_type": "course_outline",
            "provider": result["provider"],
            "model": result["model"],
            "duration_seconds": result["duration_seconds"],
            "total_days": request.days,
            "total_hours": request.days * request.hours_per_day,
            "course": course.model_dump()
        }

    except Exception as e:

        logger.error(
            "Course generation failed: %s",
            type(e).__name__
        )

        raise HTTPException(
            503,
            "Course generation failed. Check backend logs."
        ) from e
