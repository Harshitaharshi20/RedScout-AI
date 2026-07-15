import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.app.models.explanation import Explanation
from backend.app.repositories.base import BaseRepository

class ExplanationRepository(BaseRepository[Explanation]):
    def __init__(self):
        super().__init__(Explanation)

explanation_repo = ExplanationRepository()
