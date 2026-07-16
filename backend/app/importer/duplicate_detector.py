import uuid
from typing import Set, List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.models.candidate import Candidate

class DuplicateDetector:
    """
    Detects duplicate candidates by querying the PostgreSQL database using organization scoping
    and source metadata within the JSONB structured_profile column.
    """
    def __init__(self, session: AsyncSession):
        self.session = session
        
    async def get_existing_source_ids(self, organization_id: uuid.UUID, source: str, source_ids: List[str]) -> Set[str]:
        if not source_ids:
            return set()
            
        query = select(Candidate.structured_profile['metadata', 'source_id'].astext).where(
            Candidate.organization_id == organization_id,
            Candidate.structured_profile['metadata', 'source'].astext == source,
            Candidate.structured_profile['metadata', 'source_id'].astext.in_(source_ids)
        )
        
        result = await self.session.execute(query)
        return set(row[0] for row in result.all())
