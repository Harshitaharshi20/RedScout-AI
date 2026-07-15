from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.app.models.organization import Organization
from backend.app.repositories.base import BaseRepository

class OrganizationRepository(BaseRepository[Organization]):
    def __init__(self):
        super().__init__(Organization)

    async def get_by_name(self, db: AsyncSession, name: str) -> Optional[Organization]:
        query = select(Organization).filter(Organization.name == name)
        result = await db.execute(query)
        return result.scalars().first()

organization_repo = OrganizationRepository()
