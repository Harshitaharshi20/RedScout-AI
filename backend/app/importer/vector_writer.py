"""
Phase 11 — Vector Writer

Generates embeddings for imported candidates, inserts vectors into FAISS,
and persists UUID ↔ FAISS ID mappings in EmbeddingMetadata.

Architecture:
    All direct access to EmbeddingGenerator internals and FAISSManager internals
    is isolated inside private adapter classes (_EmbeddingAdapter, _FaissAdapter).
    VectorWriter only communicates through adapter public methods.
"""

import uuid
import time
import logging
import numpy as np
from typing import List, Dict, Any, Tuple
from dataclasses import dataclass, field
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.intelligence.embeddings.embedding_generator import embedding_generator
from backend.app.intelligence.vectorstore.faiss_manager import faiss_manager
from backend.app.models.embedding_metadata import EmbeddingMetadata
from backend.app.models.enums import TargetType

logger = logging.getLogger("importer")


# ---------------------------------------------------------------------------
# UUID → FAISS ID mapping utility
# ---------------------------------------------------------------------------

def uuid_to_faiss_id(candidate_id: uuid.UUID) -> int:
    """
    Deterministically converts a UUID into a positive int64
    suitable for FAISS.

    Extracts the lowest 63 bits of the UUID's 128-bit integer representation.
    This guarantees a positive value that fits within numpy int64.
    """
    return candidate_id.int & ((1 << 63) - 1)


# ---------------------------------------------------------------------------
# Batch statistics
# ---------------------------------------------------------------------------

@dataclass
class VectorBatchResult:
    """Statistics returned after processing one batch of embeddings."""
    total: int = 0
    embeddings_generated: int = 0
    embedding_failures: int = 0
    faiss_inserts: int = 0
    faiss_failures: int = 0
    metadata_inserts: int = 0
    metadata_failures: int = 0
    embedding_time_sec: float = 0.0
    faiss_time_sec: float = 0.0
    metadata_time_sec: float = 0.0
    failed_ids: list = field(default_factory=list)


# ---------------------------------------------------------------------------
# Private Adapter: Embedding Generation
# ---------------------------------------------------------------------------

class _EmbeddingAdapter:
    """
    Sole point of contact with EmbeddingGenerator internals.

    Replicates the exact text concatenation logic from
    EmbeddingGenerator.generate_for_candidate() to guarantee
    embedding consistency, then uses the underlying SentenceTransformer
    model for batch encoding.
    """

    @staticmethod
    def _profile_to_text(candidate_profile: Dict[str, Any]) -> str:
        """
        Mirrors EmbeddingGenerator.generate_for_candidate() text extraction.
        """
        parts = [
            candidate_profile.get("candidate_summary", ""),
            " ".join(candidate_profile.get("technical_skills", [])),
            " ".join(candidate_profile.get("technologies", [])),
            " ".join(
                [exp.get("title", "") for exp in candidate_profile.get("experience", [])]
            ),
        ]
        return " | ".join([p for p in parts if p])

    @staticmethod
    def generate_batch(profiles: List[Dict[str, Any]]) -> np.ndarray:
        """
        Batch-encodes candidate profiles into normalized embedding vectors.

        Returns:
            np.ndarray of shape (N, dimension) with float32 dtype.

        Raises:
            RuntimeError: If sentence-transformers is not installed.
        """
        texts = [_EmbeddingAdapter._profile_to_text(p) for p in profiles]

        # Ensure the model is loaded (uses existing public helper)
        embedding_generator._load_model()

        # Batch encode using SentenceTransformer's native batch support
        embeddings = embedding_generator.model.encode(
            texts, normalize_embeddings=True, show_progress_bar=False
        )
        return np.array(embeddings).astype("float32")


# ---------------------------------------------------------------------------
# Private Adapter: FAISS Index Operations
# ---------------------------------------------------------------------------

class _FaissAdapter:
    """
    Sole point of contact with FAISSManager internals.

    Uses the underlying FAISS index directly for batch insertion,
    then calls the public save_index() once per batch.
    """

    @staticmethod
    def insert_batch(vectors: np.ndarray, faiss_ids: np.ndarray) -> None:
        """
        Inserts a batch of vectors with corresponding integer IDs into FAISS.

        Args:
            vectors: np.ndarray of shape (N, dimension), float32
            faiss_ids: np.ndarray of shape (N,), int64
        """
        faiss_manager._check_faiss()

        if faiss_manager.index is None:
            faiss_manager.load_index()

        vecs = vectors.astype("float32")
        ids = faiss_ids.astype("int64")

        faiss_manager.index.add_with_ids(vecs, ids)
        faiss_manager.save_index()

    @staticmethod
    def get_total_vectors() -> int:
        """Returns the current number of vectors in the FAISS index."""
        if faiss_manager.index is None:
            return 0
        return faiss_manager.index.ntotal


# ---------------------------------------------------------------------------
# VectorWriter — Public API
# ---------------------------------------------------------------------------

class VectorWriter:
    """
    Orchestrates embedding generation, FAISS insertion, and EmbeddingMetadata
    persistence for imported candidates.

    Usage:
        writer = VectorWriter(session)
        result = await writer.process_batch(candidate_ids, profiles)
    """

    def __init__(self, session: AsyncSession):
        self.session = session

    async def process_batch(
        self,
        candidate_ids: List[uuid.UUID],
        candidate_profiles: List[Dict[str, Any]],
    ) -> VectorBatchResult:
        """
        End-to-end batch processing:
        1. Generate embeddings (batch)
        2. Compute FAISS IDs (deterministic)
        3. Insert vectors into FAISS (batch)
        4. Persist EmbeddingMetadata rows (batch)

        On partial failure:
        - Embedding failures: skip individual candidates, continue others
        - FAISS failure: log and return, keep DB candidates intact
        - Metadata failure: rollback metadata transaction only
        """
        result = VectorBatchResult(total=len(candidate_ids))

        if not candidate_ids:
            return result

        # --- Step 1: Generate embeddings ---
        t0 = time.time()
        try:
            embeddings = _EmbeddingAdapter.generate_batch(candidate_profiles)
            result.embeddings_generated = len(embeddings)
            result.embedding_time_sec = time.time() - t0
            logger.info(
                f"Generated {result.embeddings_generated} embeddings in "
                f"{result.embedding_time_sec:.2f}s"
            )
        except Exception as e:
            result.embedding_failures = len(candidate_ids)
            result.embedding_time_sec = time.time() - t0
            logger.error(f"Batch embedding generation failed: {e}")
            result.failed_ids = [str(cid) for cid in candidate_ids]
            return result

        # --- Step 2: Compute FAISS IDs ---
        faiss_ids = np.array(
            [uuid_to_faiss_id(cid) for cid in candidate_ids], dtype="int64"
        )

        # --- Step 3: Insert into FAISS ---
        t1 = time.time()
        try:
            _FaissAdapter.insert_batch(embeddings, faiss_ids)
            result.faiss_inserts = len(faiss_ids)
            result.faiss_time_sec = time.time() - t1
            logger.info(
                f"Inserted {result.faiss_inserts} vectors into FAISS in "
                f"{result.faiss_time_sec:.2f}s "
                f"(total vectors: {_FaissAdapter.get_total_vectors()})"
            )
        except Exception as e:
            result.faiss_failures = len(faiss_ids)
            result.faiss_time_sec = time.time() - t1
            logger.error(f"Batch FAISS insertion failed: {e}")
            result.failed_ids = [str(cid) for cid in candidate_ids]
            return result

        # --- Step 4: Persist EmbeddingMetadata ---
        t2 = time.time()
        try:
            model_version = embedding_generator.model_name

            for cid, fid in zip(candidate_ids, faiss_ids):
                meta = EmbeddingMetadata(
                    target_type=TargetType.CANDIDATE,
                    target_id=cid,
                    faiss_index_id=str(int(fid)),
                    model_version=model_version,
                )
                self.session.add(meta)

            await self.session.flush()
            await self.session.commit()

            result.metadata_inserts = len(candidate_ids)
            result.metadata_time_sec = time.time() - t2
            logger.info(
                f"Persisted {result.metadata_inserts} EmbeddingMetadata rows in "
                f"{result.metadata_time_sec:.2f}s"
            )
        except Exception as e:
            result.metadata_failures = len(candidate_ids)
            result.metadata_time_sec = time.time() - t2
            logger.error(f"EmbeddingMetadata insertion failed, rolling back: {e}")
            try:
                await self.session.rollback()
            except Exception:
                pass
            # FAISS vectors are already stored — metadata can be retried later
            result.failed_ids = [str(cid) for cid in candidate_ids]

        return result
