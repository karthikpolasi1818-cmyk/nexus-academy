import re
from sqlalchemy import select
from app.core.database import SessionLocal
from app.models.learning import Department

DEPARTMENTS = [
    "Artificial Intelligence",
    "Programming Languages",
    "Software Development",
    "Computer Science",
    "Data Science and Analytics",
    "Data Engineering",
    "Databases",
    "Cloud Computing, DevOps and MLOps",
    "Cybersecurity",
    "Electronics and Communication Engineering",
    "Electrical Engineering",
    "Mechanical Engineering",
    "Civil Engineering and Architecture",
    "Robotics and Automation",
    "Mathematics",
    "Science",
    "Medicine and Healthcare",
    "Business and Management",
    "Finance, Accounting and Economics",
    "Marketing and Sales",
    "Design and Creative Arts",
    "Game Development",
    "Law and Governance",
    "Languages",
    "Humanities and Social Sciences",
    "School Education",
    "Competitive Examinations",
    "Research and Innovation",
    "Personal and Professional Development",
    "Agriculture and Environmental Studies",
    "Music and Performing Arts",
    "Vocational and Practical Skills",
    "Emerging and Future Technologies"
]

def seed_departments():
    with SessionLocal() as db:
        for name in DEPARTMENTS:
            slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")

            existing = db.scalar(
                select(Department).where(Department.slug == slug)
            )

            if not existing:
                db.add(
                    Department(
                        name=name,
                        slug=slug,
                        description=f"Explore learning opportunities in {name}."
                    )
                )

        db.commit()

    print("33 department definitions processed successfully.")
