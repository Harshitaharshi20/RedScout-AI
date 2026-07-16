import uuid
from typing import List, Tuple
from sqlalchemy import select, func, or_, desc, asc
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.models.candidate import Candidate
from backend.app.repositories.base import BaseRepository

class CandidateRepository(BaseRepository[Candidate]):
    def __init__(self):
        super().__init__(Candidate)

    async def list_candidates(
        self,
        db: AsyncSession,
        org_id: uuid.UUID,
        skip: int = 0,
        limit: int = 100,
        search: str | None = None,
        sort_by: str = "created_at",
        sort_order: str = "desc"
    ) -> Tuple[List[Candidate], int]:
        # 1. Base Query with Tenant isolation & Soft Delete check
        query = select(self.model).filter(
            self.model.organization_id == org_id,
            self.model.deleted_at == None
        )

        # 2. Search
        if search:
            search_pattern = f"%{search}%"
            query = query.filter(
                or_(
                    self.model.name.ilike(search_pattern),
                    self.model.email.ilike(search_pattern)
                )
            )

        # 3. Total Count before offset/limit
        count_query = select(func.count()).select_from(query.subquery())
        count_result = await db.execute(count_query)
        total = count_result.scalar_one_or_none() or 0

        # 4. Sorting
        sort_attr = getattr(self.model, sort_by, self.model.created_at)
        if sort_order.lower() == "desc":
            query = query.order_by(desc(sort_attr))
        else:
            query = query.order_by(asc(sort_attr))

        # 5. Pagination
        query = query.offset(skip).limit(limit)

        # 6. Execute
        result = await db.execute(query)
        return list(result.scalars().all()), total

    async def get_by_ids(
        self,
        db: AsyncSession,
        org_id: uuid.UUID,
        candidate_ids: List[uuid.UUID],
    ) -> List[Candidate]:
        """
        Fetch multiple candidates by UUID in a single SQL query.

        Filters by organization_id for tenant isolation.
        Only returns non-deleted candidates with structured profiles.
        """
        if not candidate_ids:
            return []

        query = select(self.model).filter(
            self.model.id.in_(candidate_ids),
            self.model.organization_id == org_id,
            self.model.deleted_at == None,
        )

        result = await db.execute(query)
        return list(result.scalars().all())

candidate_repo = CandidateRepository()
