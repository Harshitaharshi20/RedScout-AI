import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.app.models.embedding_metadata import EmbeddingMetadata
from backend.app.repositories.base import BaseRepository

class EmbeddingMetadataRepository(BaseRepository[EmbeddingMetadata]):
    def __init__(self):
        super().__init__(EmbeddingMetadata)

embedding_meta_repo = EmbeddingMetadataRepository()
