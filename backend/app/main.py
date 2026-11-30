
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.connection import Base, engine

# Import database models
from app.models.veteran import Veteran
from app.models.job import Job
from app.models.application import JobApplication
from app.models.admin import Admin

# Import API routers
from app.routes.auth import router as auth_router
from app.routes.jobs import router as jobs_router
from app.routes.applications import router as applications_router
from app.routes.admin import router as admin_router


# Create database tables
Base.metadata.create_all(bind=engine)


# Initialize FastAPI application
app = FastAPI(
    title="Veer Setu API",
    description="Veteran Career Transition and Skill Development Platform",
    version="1.0.0"
)


# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(auth_router)
app.include_router(jobs_router)
app.include_router(applications_router)
app.include_router(admin_router)


# Root endpoint
@app.get("/")
def root():
    return {
        "message": "Welcome to Veer Setu API",
        "status": "running"
    }


# Health check endpoint
@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "service": "veer-setu-backend"
    }
