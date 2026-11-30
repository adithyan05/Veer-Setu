
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, Field
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from sqlalchemy import func
from passlib.context import CryptContext

from app.database.connection import get_db
from app.models.admin import Admin
from app.models.veteran import Veteran
from app.models.job import Job
from app.models.application import JobApplication


# ==================================================
# ROUTER CONFIGURATION
# ==================================================

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin"]
)


# ==================================================
# SECURITY CONFIGURATION
# ==================================================

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

SECRET_KEY = "veer-setu-development-secret-change-before-deployment"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/admin/login"
)


# ==================================================
# PYDANTIC SCHEMAS
# ==================================================

class AdminJobCreate(BaseModel):
    title: str = Field(..., min_length=2)
    company: str = Field(..., min_length=2)
    location: str
    employment_type: str
    category: str
    salary_range: str
    experience: str
    description: str
    skills: str
    qualifications: str
    is_active: bool = True


class AdminJobUpdate(BaseModel):
    title: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = None
    category: Optional[str] = None
    salary_range: Optional[str] = None
    experience: Optional[str] = None
    description: Optional[str] = None
    skills: Optional[str] = None
    qualifications: Optional[str] = None
    is_active: Optional[bool] = None


class AdminJobStatus(BaseModel):
    is_active: bool


class AdminApplicationStatus(BaseModel):
    status: str


# ==================================================
# HELPER FUNCTIONS
# ==================================================

def verify_password(plain_password: str, hashed_password: str):
    return pwd_context.verify(plain_password, hashed_password)


def create_admin_token(admin_id: int):
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(admin_id),
        "role": "admin",
        "exp": expire
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def get_current_admin(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate admin credentials",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        admin_id = payload.get("sub")
        role = payload.get("role")

        if admin_id is None or role != "admin":
            raise credentials_exception

        admin_id = int(admin_id)

    except (JWTError, ValueError, TypeError):
        raise credentials_exception

    admin = db.query(Admin).filter(
        Admin.id == admin_id
    ).first()

    if admin is None:
        raise credentials_exception

    return admin


def serialize_job(job: Job):
    return {
        "id": job.id,
        "title": job.title,
        "company": job.company,
        "location": job.location,
        "employment_type": job.employment_type,
        "category": job.category,
        "salary_range": job.salary_range,
        "experience": job.experience,
        "description": job.description,
        "skills": job.skills,
        "qualifications": job.qualifications,
        "is_active": job.is_active,
        "created_at": job.created_at
    }


# ==================================================
# ADMIN LOGIN
# ==================================================

@router.post("/login")
def admin_login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    admin = db.query(Admin).filter(
        Admin.email == form_data.username
    ).first()

    if not admin or not verify_password(
        form_data.password,
        admin.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )

    access_token = create_admin_token(admin.id)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "admin": {
            "id": admin.id,
            "full_name": admin.full_name,
            "email": admin.email
        }
    }


# ==================================================
# GET ADMIN PROFILE
# ==================================================

@router.get("/me")
def get_admin_profile(
    current_admin: Admin = Depends(get_current_admin)
):
    return {
        "id": current_admin.id,
        "full_name": current_admin.full_name,
        "email": current_admin.email
    }


# ==================================================
# ADMIN DASHBOARD STATISTICS
# ==================================================

@router.get("/dashboard")
def admin_dashboard(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    total_veterans = db.query(Veteran).count()

    total_active_jobs = db.query(Job).filter(
        Job.is_active.is_(True)
    ).count()

    total_applications = db.query(JobApplication).count()

    pending_applications = db.query(JobApplication).filter(
        func.lower(JobApplication.status) == "pending"
    ).count()

    shortlisted_applications = db.query(JobApplication).filter(
        func.lower(JobApplication.status) == "shortlisted"
    ).count()

    selected_applications = db.query(JobApplication).filter(
        func.lower(JobApplication.status) == "selected"
    ).count()

    rejected_applications = db.query(JobApplication).filter(
        func.lower(JobApplication.status) == "rejected"
    ).count()

    return {
        "total_veterans": total_veterans,
        "total_active_jobs": total_active_jobs,
        "total_applications": total_applications,
        "pending_applications": pending_applications,
        "shortlisted_applications": shortlisted_applications,
        "selected_applications": selected_applications,
        "rejected_applications": rejected_applications
    }


# ==================================================
# GET ALL VETERANS
# ==================================================

@router.get("/veterans")
def get_all_veterans(
    search: Optional[str] = None,
    branch: Optional[str] = None,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    query = db.query(Veteran)

    if search:
        search_term = f"%{search}%"

        query = query.filter(
            (Veteran.full_name.ilike(search_term)) |
            (Veteran.email.ilike(search_term))
        )

    if branch:
        query = query.filter(
            Veteran.branch.ilike(f"%{branch}%")
        )

    veterans = query.order_by(
        Veteran.id.desc()
    ).all()

    return [
        {
            "id": veteran.id,
            "full_name": veteran.full_name,
            "email": veteran.email,
            "branch": veteran.branch,
            "rank": veteran.rank,
            "service_years": veteran.service_years,
            "service_description": veteran.service_description,
            "skills": veteran.skills,
            "education": veteran.education,
            "certifications": veteran.certifications,
            "preferred_roles": veteran.preferred_roles,
            "preferred_location": veteran.preferred_location,
            "created_at": veteran.created_at
        }
        for veteran in veterans
    ]


# ==================================================
# GET ALL JOBS
# ==================================================

@router.get("/jobs")
def get_admin_jobs(
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    query = db.query(Job)

    if search:
        search_term = f"%{search}%"

        query = query.filter(
            (Job.title.ilike(search_term)) |
            (Job.company.ilike(search_term)) |
            (Job.location.ilike(search_term))
        )

    jobs = query.order_by(
        Job.id.desc()
    ).all()

    return [serialize_job(job) for job in jobs]


# ==================================================
# CREATE JOB
# ==================================================

@router.post("/jobs")
def create_admin_job(
    job_data: AdminJobCreate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    new_job = Job(
        title=job_data.title,
        company=job_data.company,
        location=job_data.location,
        employment_type=job_data.employment_type,
        category=job_data.category,
        salary_range=job_data.salary_range,
        experience=job_data.experience,
        description=job_data.description,
        skills=job_data.skills,
        qualifications=job_data.qualifications,
        is_active=job_data.is_active
    )

    db.add(new_job)
    db.commit()
    db.refresh(new_job)

    return {
        "message": "Job created successfully",
        "job": serialize_job(new_job)
    }


# ==================================================
# UPDATE JOB
# ==================================================

@router.put("/jobs/{job_id}")
def update_admin_job(
    job_id: int,
    job_data: AdminJobUpdate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    job = db.query(Job).filter(
        Job.id == job_id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    update_data = job_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(job, field, value)

    db.commit()
    db.refresh(job)

    return {
        "message": "Job updated successfully",
        "job": serialize_job(job)
    }


# ==================================================
# ACTIVATE / DEACTIVATE JOB
# ==================================================

@router.patch("/jobs/{job_id}/status")
def update_job_status(
    job_id: int,
    status_data: AdminJobStatus,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    job = db.query(Job).filter(
        Job.id == job_id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    job.is_active = status_data.is_active

    db.commit()
    db.refresh(job)

    return {
        "message": "Job status updated successfully",
        "job": serialize_job(job)
    }


# ==================================================
# DELETE JOB
# ==================================================

@router.delete("/jobs/{job_id}")
def delete_admin_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    job = db.query(Job).filter(
        Job.id == job_id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    existing_applications = db.query(
        JobApplication
    ).filter(
        JobApplication.job_id == job_id
    ).first()

    if existing_applications:
        raise HTTPException(
            status_code=400,
            detail=(
                "This job has applications. "
                "Deactivate it instead of deleting it."
            )
        )

    db.delete(job)
    db.commit()

    return {
        "message": "Job deleted successfully",
        "job_id": job_id
    }


# ==================================================
# APPLICATION MANAGEMENT - GET ALL APPLICATIONS
# ==================================================

@router.get("/applications")
def get_all_applications(
    search: Optional[str] = None,
    application_status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    query = (
        db.query(JobApplication, Veteran, Job)
        .join(
            Veteran,
            JobApplication.veteran_id == Veteran.id
        )
        .join(
            Job,
            JobApplication.job_id == Job.id
        )
    )

    if search:
        search_term = f"%{search.strip()}%"

        query = query.filter(
            (Veteran.full_name.ilike(search_term)) |
            (Veteran.email.ilike(search_term)) |
            (Job.title.ilike(search_term)) |
            (Job.company.ilike(search_term))
        )

    if application_status:
        query = query.filter(
            func.lower(JobApplication.status)
            == application_status.strip().lower()
        )

    results = query.order_by(
        JobApplication.applied_at.desc()
    ).all()

    applications = []

    for application, veteran, job in results:
        applications.append({
            "id": application.id,
            "status": application.status,
            "applied_at": application.applied_at,
            "updated_at": application.updated_at,

            "veteran": {
                "id": veteran.id,
                "full_name": veteran.full_name,
                "email": veteran.email,
                "branch": veteran.branch,
                "rank": veteran.rank,
                "service_years": veteran.service_years,
                "skills": veteran.skills,
                "education": veteran.education,
                "certifications": veteran.certifications
            },

            "job": {
                "id": job.id,
                "title": job.title,
                "company": job.company,
                "location": job.location,
                "category": job.category,
                "salary_range": job.salary_range
            }
        })

    return applications


# ==================================================
# APPLICATION MANAGEMENT - GET APPLICATION DETAILS
# ==================================================

@router.get("/applications/{application_id}")
def get_application_details(
    application_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    result = (
        db.query(JobApplication, Veteran, Job)
        .join(
            Veteran,
            JobApplication.veteran_id == Veteran.id
        )
        .join(
            Job,
            JobApplication.job_id == Job.id
        )
        .filter(
            JobApplication.id == application_id
        )
        .first()
    )

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    application, veteran, job = result

    return {
        "id": application.id,
        "status": application.status,
        "applied_at": application.applied_at,
        "updated_at": application.updated_at,

        "veteran": {
            "id": veteran.id,
            "full_name": veteran.full_name,
            "email": veteran.email,
            "branch": veteran.branch,
            "rank": veteran.rank,
            "service_years": veteran.service_years,
            "service_description": veteran.service_description,
            "skills": veteran.skills,
            "education": veteran.education,
            "certifications": veteran.certifications,
            "preferred_roles": veteran.preferred_roles,
            "preferred_location": veteran.preferred_location
        },

        "job": {
            "id": job.id,
            "title": job.title,
            "company": job.company,
            "location": job.location,
            "employment_type": job.employment_type,
            "category": job.category,
            "salary_range": job.salary_range,
            "experience": job.experience,
            "description": job.description,
            "skills": job.skills,
            "qualifications": job.qualifications
        }
    }


# ==================================================
# APPLICATION MANAGEMENT - UPDATE STATUS
# ==================================================

@router.patch("/applications/{application_id}/status")
def update_application_status(
    application_id: int,
    data: AdminApplicationStatus,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    allowed_statuses = [
        "Pending",
        "Shortlisted",
        "Selected",
        "Rejected"
    ]

    normalized_status = data.status.strip().lower()

    status_mapping = {
        item.lower(): item
        for item in allowed_statuses
    }

    if normalized_status not in status_mapping:
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid status. Allowed values: "
                "Pending, Shortlisted, Selected, Rejected."
            )
        )

    application = db.query(JobApplication).filter(
        JobApplication.id == application_id
    ).first()

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    application.status = status_mapping[normalized_status]
    application.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(application)

    return {
        "message": "Application status updated successfully",
        "application_id": application.id,
        "status": application.status,
        "updated_at": application.updated_at
    }
