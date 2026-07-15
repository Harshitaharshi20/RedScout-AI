import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.app.models.ai_processing_job import AIProcessingJob
from backend.app.repositories.base import BaseRepository
from backend.app.models.enums import AIJobStatus

class AIProcessingJobRepository(BaseRepository[AIProcessingJob]):
    def __init__(self):
        super().__init__(AIProcessingJob)

    async def update_status(self, db: AsyncSession, job_id: uuid.UUID, status: AIJobStatus, error_message: str = None) -> Optional[AIProcessingJob]:
        job = await self.get(db, job_id)
        if job:
            job.status = status
            if error_message:
                job.error_message = error_message
            await db.commit()
            await db.refresh(job)
        return job

ai_job_repo = AIProcessingJobRepository()
