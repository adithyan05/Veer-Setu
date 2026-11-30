
from pydantic import BaseModel, EmailStr, Field


class VeteranRegistration(BaseModel):
    fullName: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8)

    branch: str
    rank: str
    serviceYears: int = Field(ge=1, le=60)
    serviceDescription: str = ""

    skills: str
    education: str
    certifications: str = ""

    preferredRoles: str
    preferredLocation: str
