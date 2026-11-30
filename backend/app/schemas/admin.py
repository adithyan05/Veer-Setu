
from pydantic import BaseModel, EmailStr, Field


class AdminLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)


class AdminResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
