from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.core.database import get_db
from app.models.learning import Department, Course

router = APIRouter(prefix="/api/v1", tags=["Catalog"])


@router.get("/departments")
def departments(db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Department).order_by(Department.id)
    ).all()

    return [
        {
            "id": row.id,
            "name": row.name,
            "slug": row.slug,
            "description": row.description
        }
        for row in rows
    ]


@router.get("/courses")
def courses(
    search: str = "",
    department_id: int | None = None,
    level: str | None = None,
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    stmt = select(Course).where(Course.published.is_(True))

    if search:
        stmt = stmt.where(Course.title.ilike(f"%{search}%"))

    if department_id is not None:
        stmt = stmt.where(Course.department_id == department_id)

    if level:
        stmt = stmt.where(Course.level == level)

    rows = db.scalars(
        stmt.order_by(Course.id).offset(offset).limit(limit)
    ).all()

    return [
        {
            "id": row.id,
            "title": row.title,
            "description": row.description,
            "department_id": row.department_id,
            "level": row.level,
            "status": row.status,
            "duration_hours": row.duration_hours
        }
        for row in rows
    ]
