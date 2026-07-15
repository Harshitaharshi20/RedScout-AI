import uuid
from typing import Sequence, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.app.models.job import Job
from backend.app.repositories.base import BaseRepository
from backend.app.models.enums import JobStatus

class JobRepository(BaseRepository[Job]):
    def __init__(self):
        super().__init__(Job)

    async def get_by_id_and_org(self, db: AsyncSession, job_id: uuid.UUID, org_id: uuid.UUID) -> Optional[Job]:
        query = select(Job).filter(Job.id == job_id, Job.organization_id == org_id, Job.deleted_at == None)
        result = await db.execute(query)
        return result.scalars().first()

    async def list_by_org(self, db: AsyncSession, org_id: uuid.UUID, skip: int = 0, limit: int = 100) -> tuple[Sequence[Job], int]:
        from sqlalchemy import func
        count_query = select(func.count()).select_from(Job).filter(Job.organization_id == org_id, Job.deleted_at == None)
        count_result = await db.execute(count_query)
        total = count_result.scalar_one_or_none() or 0

        query = select(Job).filter(Job.organization_id == org_id, Job.deleted_at == None).offset(skip).limit(limit)
        result = await db.execute(query)
        items = result.scalars().all()
        return items, total

    async def archive(self, db: AsyncSession, job_id: uuid.UUID, org_id: uuid.UUID) -> bool:
        job = await self.get_by_id_and_org(db, job_id, org_id)
        if job:
            job.status = JobStatus.CLOSED
            await db.commit()
            return True
        return False

job_repo = JobRepository()
