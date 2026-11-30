
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.database.connection import Base


class Veteran(Base):
    __tablename__ = "veterans"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)

    branch = Column(String(50), nullable=False)
    rank = Column(String(100), nullable=False)
    service_years = Column(Integer, nullable=False)
    service_description = Column(Text, nullable=True)

    skills = Column(Text, nullable=False)
    education = Column(Text, nullable=False)
    certifications = Column(Text, nullable=True)

    preferred_roles = Column(Text, nullable=False)
    preferred_location = Column(String(150), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
