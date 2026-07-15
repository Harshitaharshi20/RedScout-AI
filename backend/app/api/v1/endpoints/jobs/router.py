import uuid
from typing import Any
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.database.session import get_db_session
from backend.app.schemas.job.schemas import JobCreateRequest, JobUpdateRequest, JobResponse, JobListResponse, JobSummaryResponse
from backend.app.services.job.service import job_service
from backend.app.api.deps import get_current_active_user
from backend.app.models.user import User

router = APIRouter()

def success_response(data: Any, message: str = "Success"):
    return {"success": True, "message": message, "data": data}

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_job(req: JobCreateRequest, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db_session)):
    """Create a job and trigger AI JD parsing."""
    job = await job_service.create_job(db, req, current_user.organization_id, current_user.id)
    return success_response(data=JobResponse.model_validate(job), message="Job created and parsed successfully")

@router.get("")
async def list_jobs(skip: int = 0, limit: int = 100, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db_session)):
    """List jobs strictly bound to the authenticated organization."""
    items, total = await job_service.list_jobs(db, current_user.organization_id, skip, limit)
    data = {"items": [JobSummaryResponse.model_validate(i) for i in items], "total": total}
    return success_response(data=data, message="Jobs retrieved")

@router.get("/{job_id}")
async def get_job(job_id: uuid.UUID, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db_session)):
    """Get a specific job with AI analysis."""
    job = await job_service.get_job(db, job_id, current_user.organization_id)
    return success_response(data=JobResponse.model_validate(job), message="Job retrieved")

@router.patch("/{job_id}")
async def update_job(job_id: uuid.UUID, req: JobUpdateRequest, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db_session)):
    """Update job status or title."""
    job = await job_service.update_job(db, job_id, req, current_user.organization_id)
    return success_response(data=JobResponse.model_validate(job), message="Job updated")

@router.delete("/{job_id}")
async def archive_job(job_id: uuid.UUID, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db_session)):
    """Archive a job seamlessly into a closed status."""
    await job_service.archive_job(db, job_id, current_user.organization_id)
    return success_response(data=None, message="Job archived successfully")
