from fastapi import APIRouter, Depends, UploadFile, File, status, HTTPException
import uuid
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Any
from backend.app.database.session import get_db_session
from backend.app.schemas.resume.schemas import ResumeResponse, ResumeStatusDetailResponse, ResumeTimestamps
from backend.app.services.resume.service import resume_service
from backend.app.api.deps import get_current_active_user
from backend.app.models.user import User
from backend.app.models.resume import Resume
from backend.app.models.ai_processing_job import AIProcessingJob
from backend.app.models.candidate import Candidate
from backend.app.models.enums import TargetType, ResumeStatus

router = APIRouter()

def success_response(data: Any, message: str = "Success"):
    return {"success": True, "message": message, "data": data}

@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...), 
    current_user: User = Depends(get_current_active_user), 
    db: AsyncSession = Depends(get_db_session)
):
    """Upload a resume and trigger the document intelligence AI pipeline."""
    resume = await resume_service.process_upload(db, file, current_user.organization_id)
    return success_response(data=ResumeResponse.model_validate(resume), message="Resume uploaded and processed")

@router.get("")
async def list_resumes(
    skip: int = 0, limit: int = 100, 
    current_user: User = Depends(get_current_active_user), 
    db: AsyncSession = Depends(get_db_session)
):
    """List resumes for the organization."""
    items, total = await resume_service.list_resumes(db, current_user.organization_id, skip, limit)
    data = {"items": [ResumeResponse.model_validate(i) for i in items], "total": total}
    return success_response(data=data, message="Resumes retrieved")

@router.get("/{resume_id}", response_model=dict, status_code=status.HTTP_200_OK)
async def get_resume_status(
    resume_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    """Retrieve detailed parsing timeline status, progress metrics, and AI job states."""
    # 1. Fetch Resume & Verify organization ownership
    resume_query = select(Resume).filter(
        Resume.id == resume_id,
        Resume.organization_id == current_user.organization_id
    )
    resume_res = await db.execute(resume_query)
    resume = resume_res.scalars().first()
    
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    # 2. Fetch AI Processing Job
    job_query = select(AIProcessingJob).filter(
        AIProcessingJob.target_id == resume_id,
        AIProcessingJob.target_type == TargetType.RESUME.value
    )
    job_res = await db.execute(job_query)
    ai_job = job_res.scalars().first()

    # 3. Fetch Candidate for Meta Analysis
    cand_query = select(Candidate).filter(Candidate.resume_id == resume_id)
    cand_res = await db.execute(cand_query)
    candidate = cand_res.scalars().first()

    # 4. Map progress step details
    progress_percentage = 0.0
    current_step = "Queuing document for ingestion"
    
    if resume.status == ResumeStatus.UPLOADED:
        progress_percentage = 10.0
        current_step = "Document uploaded successfully"
    elif resume.status == ResumeStatus.PARSING:
        progress_percentage = 60.0
        current_step = "Extracting text and calling Gemini intelligence analyzer"
    elif resume.status == ResumeStatus.PROCESSED:
        progress_percentage = 100.0
        current_step = "Document intelligence parsing completed"
    elif resume.status == ResumeStatus.FAILED:
        progress_percentage = 100.0
        current_step = "Parsing failed"
        if ai_job and ai_job.error_message:
            current_step = f"Parsing failed: {ai_job.error_message}"

    timestamps = ResumeTimestamps(
        created_at=resume.created_at,
        started_at=ai_job.started_at if ai_job else None,
        completed_at=ai_job.completed_at if ai_job else None
    )

    processing_metadata = None
    if candidate and isinstance(candidate.structured_profile, dict):
        processing_metadata = candidate.structured_profile.get("_meta")

    status_data = ResumeStatusDetailResponse(
        id=resume.id,
        resume_status=resume.status,
        progress_percentage=progress_percentage,
        current_step=current_step,
        ai_job_status=ai_job.status if ai_job else None,
        timestamps=timestamps,
        processing_metadata=processing_metadata
    )

    return success_response(data=status_data.model_dump(), message="Resume parsing status retrieved successfully")
