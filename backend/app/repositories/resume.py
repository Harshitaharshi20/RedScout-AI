import uuid
from typing import Optional, Sequence
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.app.models.resume import Resume
from backend.app.models.enums import ResumeStatus
from backend.app.repositories.base import BaseRepository

class ResumeRepository(BaseRepository[Resume]):
    def __init__(self):
        super().__init__(Resume)

    async def get_by_id_and_org(self, db: AsyncSession, resume_id: uuid.UUID, org_id: uuid.UUID) -> Optional[Resume]:
        query = select(Resume).filter(Resume.id == resume_id, Resume.organization_id == org_id)
        result = await db.execute(query)
        return result.scalars().first()

    async def list_by_org(self, db: AsyncSession, org_id: uuid.UUID, skip: int = 0, limit: int = 100) -> tuple[Sequence[Resume], int]:
        from sqlalchemy import func
        count_query = select(func.count()).select_from(Resume).filter(Resume.organization_id == org_id)
        count_result = await db.execute(count_query)
        total = count_result.scalar_one_or_none() or 0

        query = select(Resume).filter(Resume.organization_id == org_id).offset(skip).limit(limit)
        result = await db.execute(query)
        items = result.scalars().all()
        return items, total

    async def update_status(self, db: AsyncSession, resume_id: uuid.UUID, status: ResumeStatus) -> Optional[Resume]:
        resume = await self.get(db, resume_id)
        if resume:
            resume.status = status
            await db.commit()
            await db.refresh(resume)
        return resume

resume_repo = ResumeRepository()
