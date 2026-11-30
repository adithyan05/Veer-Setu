
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.application import JobApplication
from app.models.job import Job
from app.models.veteran import Veteran
from app.routes.auth import get_current_veteran


router = APIRouter(
    prefix="/api/applications",
    tags=["Job Applications"]
)


class ApplicationResponse(BaseModel):
    id: int
    veteran_id: int
    job_id: int
    status: str
    applied_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ApplicationListItem(BaseModel):
    id: int
    job_id: int
    job_title: str
    company: str
    location: str
    status: str
    applied_at: datetime


@router.post("/{job_id}", response_model=ApplicationResponse, status_code=201)
def apply_for_job(
    job_id: int,
    db: Session = Depends(get_db),
    veteran: Veteran = Depends(get_current_veteran)
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.is_active.is_(True)
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found or no longer active."
        )

    existing = db.query(JobApplication).filter(
        JobApplication.veteran_id == veteran.id,
        JobApplication.job_id == job_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="You have already applied for this job."
        )

    application = JobApplication(
        veteran_id=veteran.id,
        job_id=job_id,
        status="Pending"
    )

    try:
        db.add(application)
        db.commit()
        db.refresh(application)
        return application
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to submit your application."
        )


@router.get("/my", response_model=list[ApplicationListItem])
def get_my_applications(
    db: Session = Depends(get_db),
    veteran: Veteran = Depends(get_current_veteran)
):
    results = (
        db.query(JobApplication, Job)
        .join(Job, JobApplication.job_id == Job.id)
        .filter(JobApplication.veteran_id == veteran.id)
        .order_by(JobApplication.applied_at.desc())
        .all()
    )

    return [
        {
            "id": application.id,
            "job_id": job.id,
            "job_title": job.title,
            "company": job.company,
            "location": job.location,
            "status": application.status,
            "applied_at": application.applied_at
        }
        for application, job in results
    ]


@router.get("/{application_id}", response_model=ApplicationResponse)
def get_application_status(
    application_id: int,
    db: Session = Depends(get_db),
    veteran: Veteran = Depends(get_current_veteran)
):
    application = db.query(JobApplication).filter(
        JobApplication.id == application_id,
        JobApplication.veteran_id == veteran.id
    ).first()

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found."
        )

    return application
