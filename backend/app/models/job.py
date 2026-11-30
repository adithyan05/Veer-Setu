
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
)
from sqlalchemy.sql import func

from app.database.connection import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(200), nullable=False)
    company = Column(String(200), nullable=False)
    location = Column(String(150), nullable=False)

    employment_type = Column(
        String(50),
        default="Full Time"
    )

    category = Column(String(100), nullable=False)

    salary_range = Column(String(100))
    experience = Column(String(100))

    description = Column(Text, nullable=False)
    skills = Column(Text, nullable=False)
    qualifications = Column(Text)

    is_active = Column(Boolean, default=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
