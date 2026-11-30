
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.job import Job


router = APIRouter(
    prefix="/api/jobs",
    tags=["Jobs"]
)


# Request schema for creating a job
class JobCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    company: str = Field(min_length=2, max_length=200)
    location: str = Field(min_length=2, max_length=150)
    employment_type: str = "Full Time"
    category: str = Field(min_length=2, max_length=100)
    salary_range: Optional[str] = None
    experience: Optional[str] = None
    description: str = Field(min_length=10)
    skills: str = Field(min_length=2)
    qualifications: Optional[str] = None


# Response schema
class JobResponse(BaseModel):
    id: int
    title: str
    company: str
    location: str
    employment_type: Optional[str] = None
    category: str
    salary_range: Optional[str] = None
    experience: Optional[str] = None
    description: str
    skills: str
    qualifications: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True


# Add a new job
@router.post("/", response_model=JobResponse, status_code=201)
def create_job(
    data: JobCreate,
    db: Session = Depends(get_db)
):
    job = Job(
        title=data.title,
        company=data.company,
        location=data.location,
        employment_type=data.employment_type,
        category=data.category,
        salary_range=data.salary_range,
        experience=data.experience,
        description=data.description,
        skills=data.skills,
        qualifications=data.qualifications,
        is_active=True
    )

    try:
        db.add(job)
        db.commit()
        db.refresh(job)
        return job

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create job."
        )


# Retrieve jobs with optional filters
@router.get("/", response_model=list[JobResponse])
def get_jobs(
    category: Optional[str] = Query(default=None),
    location: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db)
):
    query = db.query(Job).filter(Job.is_active.is_(True))

    if category:
        query = query.filter(Job.category.ilike(f"%{category}%"))

    if location:
        query = query.filter(Job.location.ilike(f"%{location}%"))

    if search:
        search_filter = f"%{search}%"

        query = query.filter(
            Job.title.ilike(search_filter)
            | Job.company.ilike(search_filter)
            | Job.skills.ilike(search_filter)
            | Job.description.ilike(search_filter)
        )

    return query.order_by(Job.created_at.desc()).all()


# Retrieve one job by ID
@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    job_id: int,
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.is_active.is_(True)
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found."
        )

    return job
