import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.app.models.candidate_match import CandidateMatch
from backend.app.repositories.base import BaseRepository

class CandidateMatchRepository(BaseRepository[CandidateMatch]):
    def __init__(self):
        super().__init__(CandidateMatch)

candidate_match_repo = CandidateMatchRepository()
