import uuid
import logging
from typing import Sequence
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from backend.app.schemas.job.schemas import JobCreateRequest, JobUpdateRequest
from backend.app.models.job import Job
from backend.app.models.enums import JobStatus
from backend.app.repositories.job import job_repo
from backend.app.services.ai.job_analyzer import ai_job_service

logger = logging.getLogger(__name__)

class JobService:
    async def create_job(self, db: AsyncSession, req: JobCreateRequest, org_id: uuid.UUID, user_id: uuid.UUID) -> Job:
        logger.info(f"Job Created requested by user_id: {user_id}")
        
        job_data = {
            "organization_id": org_id,
            "created_by_id": user_id,
            "title": req.title,
            "description_raw": req.description_raw,
            "status": JobStatus.PARSING
        }
        
        job = job_repo.create(db, job_data)
        await db.commit()
        await db.refresh(job)
        
        # Isolate metadata for prompt context
        metadata = {
            "department": req.department,
            "location": req.location,
            "employment_type": req.employment_type,
            "experience_level": req.experience_level,
            "salary_range": req.salary_range
        }
        
        # Offload logic strictly to the dedicated AI service
        structured = await ai_job_service.analyze_jd(req.description_raw, metadata)
        
        if structured:
            job.structured_requirements = structured
            job.status = JobStatus.OPEN
        else:
            job.status = JobStatus.OPEN # Graceful fallback to open if AI fails
            
        await db.commit()
        await db.refresh(job)
        return job

    async def get_job(self, db: AsyncSession, job_id: uuid.UUID, org_id: uuid.UUID) -> Job:
        job = await job_repo.get_by_id_and_org(db, job_id, org_id)
        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
        return job

    async def list_jobs(self, db: AsyncSession, org_id: uuid.UUID, skip: int = 0, limit: int = 100) -> tuple[Sequence[Job], int]:
        return await job_repo.list_by_org(db, org_id, skip, limit)

    async def update_job(self, db: AsyncSession, job_id: uuid.UUID, req: JobUpdateRequest, org_id: uuid.UUID) -> Job:
        job = await self.get_job(db, job_id, org_id)
        update_data = req.model_dump(exclude_unset=True)
        job = job_repo.update(db, db_obj=job, obj_in=update_data)
        await db.commit()
        await db.refresh(job)
        return job

    async def archive_job(self, db: AsyncSession, job_id: uuid.UUID, org_id: uuid.UUID) -> bool:
        success = await job_repo.archive(db, job_id, org_id)
        if not success:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
        return True

job_service = JobService()
