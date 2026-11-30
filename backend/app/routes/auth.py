
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr, Field

from app.database.connection import get_db
from app.models.veteran import Veteran
from app.schemas.veteran import VeteranRegistration

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

SECRET_KEY = "veer-setu-development-secret-change-before-deployment"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


class ProfileUpdate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    branch: str
    rank: str
    service_years: int = Field(ge=1, le=60)
    service_description: str = ""
    skills: str
    education: str
    certifications: str = ""
    preferred_roles: str
    preferred_location: str


def create_access_token(data: dict):
    to_encode = data.copy()

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    to_encode.update({"exp": expire})

    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def get_current_veteran(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Invalid or expired authentication token."
    )

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        veteran_id = payload.get("sub")

        if veteran_id is None:
            raise credentials_exception

    except JWTError:
        raise credentials_exception

    veteran = db.query(Veteran).filter(
        Veteran.id == int(veteran_id)
    ).first()

    if veteran is None:
        raise credentials_exception

    return veteran


@router.post("/register", status_code=201)
def register_veteran(
    data: VeteranRegistration,
    db: Session = Depends(get_db)
):
    existing = db.query(Veteran).filter(
        Veteran.email == data.email
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    veteran = Veteran(
        full_name=data.fullName,
        email=data.email,
        password_hash=pwd_context.hash(data.password),
        branch=data.branch,
        rank=data.rank,
        service_years=data.serviceYears,
        service_description=data.serviceDescription,
        skills=data.skills,
        education=data.education,
        certifications=data.certifications,
        preferred_roles=data.preferredRoles,
        preferred_location=data.preferredLocation
    )

    try:
        db.add(veteran)
        db.commit()
        db.refresh(veteran)

        return {
            "message": "Veteran registered successfully",
            "veteran_id": veteran.id,
            "email": veteran.email
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Registration failed. Please try again."
        )


@router.post("/login")
def login_veteran(
    data: dict,
    db: Session = Depends(get_db)
):
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        raise HTTPException(
            status_code=400,
            detail="Email and password are required."
        )

    veteran = db.query(Veteran).filter(
        Veteran.email == email.strip()
    ).first()

    if not veteran or not pwd_context.verify(
        password,
        veteran.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    access_token = create_access_token({
        "sub": str(veteran.id),
        "email": veteran.email
    })

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "veteran": {
            "id": veteran.id,
            "full_name": veteran.full_name,
            "email": veteran.email,
            "branch": veteran.branch,
            "rank": veteran.rank
        }
    }


@router.get("/me")
def get_my_profile(
    veteran: Veteran = Depends(get_current_veteran)
):
    return {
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
    }


@router.put("/me")
def update_my_profile(
    data: ProfileUpdate,
    veteran: Veteran = Depends(get_current_veteran),
    db: Session = Depends(get_db)
):
    veteran.full_name = data.full_name
    veteran.branch = data.branch
    veteran.rank = data.rank
    veteran.service_years = data.service_years
    veteran.service_description = data.service_description
    veteran.skills = data.skills
    veteran.education = data.education
    veteran.certifications = data.certifications
    veteran.preferred_roles = data.preferred_roles
    veteran.preferred_location = data.preferred_location

    try:
        db.commit()
        db.refresh(veteran)

        return {
            "message": "Profile updated successfully",
            "id": veteran.id
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update profile."
        )
