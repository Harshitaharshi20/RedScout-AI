import uuid
import logging
from typing import Optional, List, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.app.models.embedding_metadata import EmbeddingMetadata
from backend.app.models.enums import TargetType
from backend.app.repositories.base import BaseRepository

logger = logging.getLogger(__name__)

class EmbeddingMetadataRepository(BaseRepository[EmbeddingMetadata]):
    def __init__(self):
        super().__init__(EmbeddingMetadata)

    async def get_target_ids_by_faiss_ids(
        self,
        db: AsyncSession,
        faiss_ids: List[int],
        target_type: TargetType,
    ) -> Dict[int, uuid.UUID]:
        """
        Maps FAISS int64 IDs → target UUIDs via the embedding_metadata table.

        Executes a single SQL query with IN(...) filter.

        Returns:
            Dict mapping faiss_id (int) → target_id (uuid.UUID).
            Only IDs that exist in the table are included.
        """
        if not faiss_ids:
            return {}

        # faiss_index_id is stored as a string in the DB
        faiss_id_strings = [str(fid) for fid in faiss_ids]

        query = select(
            EmbeddingMetadata.faiss_index_id,
            EmbeddingMetadata.target_id,
        ).filter(
            EmbeddingMetadata.faiss_index_id.in_(faiss_id_strings),
            EmbeddingMetadata.target_type == target_type,
        )

        result = await db.execute(query)
        rows = result.all()

        mapping: Dict[int, uuid.UUID] = {}
        for faiss_str, target_id in rows:
            mapping[int(faiss_str)] = target_id

        logger.debug(
            f"Mapped {len(mapping)}/{len(faiss_ids)} FAISS IDs to {target_type.value} UUIDs"
        )
        return mapping

embedding_meta_repo = EmbeddingMetadataRepository()
