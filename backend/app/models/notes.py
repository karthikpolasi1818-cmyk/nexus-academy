from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    UniqueConstraint,
    func
)

from app.core.database import Base

class CourseNote(Base):

    __tablename__ = "course_notes"

    id = Column(Integer, primary_key=True)

    subject = Column(String(250), nullable=False)

    level = Column(String(50), nullable=False)

    chapter = Column(String(250), nullable=False)

    language = Column(String(50), nullable=False)

    content = Column(Text, nullable=False)

    model = Column(String(100))

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    __table_args__ = (
        UniqueConstraint(
            "subject",
            "level",
            "chapter",
            "language"
        ),
    )


class PersonalCourseNote(Base):

    __tablename__ = "nexus_cloud_notes"

    owner = Column(String(36), nullable=False, index=True)

    id = Column(Integer, primary_key=True)

    subject = Column(String(250), nullable=False)

    level = Column(String(50), nullable=False)

    chapter = Column(String(250), nullable=False)

    language = Column(String(50), nullable=False)

    content = Column(Text, nullable=False)

    model = Column(String(100))

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    __table_args__ = (
        UniqueConstraint(
            "owner",
            "subject",
            "level",
            "chapter",
            "language"
        ),
    )
