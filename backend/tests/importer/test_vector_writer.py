"""
Phase 11 — Vector Writer Unit Tests

Tests:
  - uuid_to_faiss_id determinism
  - 100,000 UUID collision sanity check
  - successful embedding generation (mocked)
  - FAISS insertion (mocked)
  - metadata insertion (mocked)
  - failed embedding
  - failed FAISS insertion
  - batch generation
"""

import uuid
import pytest
import numpy as np
from unittest.mock import patch, MagicMock, AsyncMock

from backend.app.importer.vector_writer import (
    uuid_to_faiss_id,
    VectorWriter,
    VectorBatchResult,
    _EmbeddingAdapter,
    _FaissAdapter,
)


# ---------------------------------------------------------------------------
# uuid_to_faiss_id tests
# ---------------------------------------------------------------------------

class TestUuidToFaissId:
    def test_deterministic(self):
        """Same UUID always produces the same FAISS ID."""
        uid = uuid.UUID("12345678-1234-5678-1234-567812345678")
        assert uuid_to_faiss_id(uid) == uuid_to_faiss_id(uid)

    def test_positive(self):
        """Result is always a positive integer."""
        for _ in range(1000):
            uid = uuid.uuid4()
            fid = uuid_to_faiss_id(uid)
            assert fid >= 0, f"Negative FAISS ID for UUID {uid}"

    def test_fits_int64(self):
        """Result fits within numpy int64 without overflow."""
        for _ in range(1000):
            uid = uuid.uuid4()
            fid = uuid_to_faiss_id(uid)
            assert fid < (1 << 63), f"FAISS ID overflows int64 for UUID {uid}"
            # Verify it roundtrips through numpy
            arr = np.array([fid], dtype="int64")
            assert arr[0] == fid

    def test_different_uuids_different_ids(self):
        """Different UUIDs produce different FAISS IDs (with overwhelming probability)."""
        uid1 = uuid.uuid4()
        uid2 = uuid.uuid4()
        assert uuid_to_faiss_id(uid1) != uuid_to_faiss_id(uid2)

    def test_100k_collision_check(self):
        """100,000 random UUIDs should produce 0 collisions."""
        ids = set()
        total = 100_000
        for _ in range(total):
            fid = uuid_to_faiss_id(uuid.uuid4())
            ids.add(fid)
        collisions = total - len(ids)
        assert collisions == 0, f"Found {collisions} collisions in {total} UUIDs"

    def test_known_value(self):
        """Test against a known computed value."""
        uid = uuid.UUID("00000000-0000-0000-0000-000000000001")
        assert uuid_to_faiss_id(uid) == 1

    def test_max_uuid(self):
        """UUID with all bits set should be masked to 63-bit max."""
        uid = uuid.UUID("ffffffff-ffff-ffff-ffff-ffffffffffff")
        fid = uuid_to_faiss_id(uid)
        assert fid == (1 << 63) - 1
        assert fid > 0


# ---------------------------------------------------------------------------
# _EmbeddingAdapter tests
# ---------------------------------------------------------------------------

class TestEmbeddingAdapter:
    def test_profile_to_text(self):
        """Text extraction mirrors EmbeddingGenerator.generate_for_candidate()."""
        profile = {
            "candidate_summary": "Senior engineer",
            "technical_skills": ["Python", "FastAPI"],
            "technologies": ["PostgreSQL"],
            "experience": [{"title": "Lead Developer"}, {"title": "SDE"}],
        }
        text = _EmbeddingAdapter._profile_to_text(profile)
        assert "Senior engineer" in text
        assert "Python FastAPI" in text
        assert "PostgreSQL" in text
        assert "Lead Developer" in text
        assert "SDE" in text

    def test_profile_to_text_empty(self):
        """Empty profile produces empty-ish text without errors."""
        text = _EmbeddingAdapter._profile_to_text({})
        assert isinstance(text, str)

    @patch("backend.app.importer.vector_writer.embedding_generator")
    def test_generate_batch(self, mock_gen):
        """Batch generation calls model.encode with a list of strings."""
        mock_model = MagicMock()
        mock_model.encode.return_value = np.random.rand(2, 384).astype("float32")
        mock_gen.model = mock_model
        mock_gen._load_model = MagicMock()

        profiles = [
            {"candidate_summary": "Dev A", "technical_skills": ["Python"]},
            {"candidate_summary": "Dev B", "technical_skills": ["Java"]},
        ]
        result = _EmbeddingAdapter.generate_batch(profiles)

        mock_gen._load_model.assert_called_once()
        mock_model.encode.assert_called_once()
        call_args = mock_model.encode.call_args
        assert len(call_args[0][0]) == 2  # Two texts
        assert result.shape == (2, 384)

    @patch("backend.app.importer.vector_writer.embedding_generator")
    def test_generate_batch_failure(self, mock_gen):
        """Embedding failure propagates as exception."""
        mock_gen._load_model = MagicMock(side_effect=RuntimeError("No model"))
        with pytest.raises(RuntimeError, match="No model"):
            _EmbeddingAdapter.generate_batch([{"candidate_summary": "test"}])


# ---------------------------------------------------------------------------
# _FaissAdapter tests
# ---------------------------------------------------------------------------

class TestFaissAdapter:
    @patch("backend.app.importer.vector_writer.faiss_manager")
    def test_insert_batch(self, mock_fm):
        """Batch insertion calls add_with_ids once and save_index once."""
        mock_index = MagicMock()
        mock_fm.index = mock_index
        mock_fm._check_faiss = MagicMock()
        mock_fm.save_index = MagicMock()

        vectors = np.random.rand(3, 384).astype("float32")
        ids = np.array([100, 200, 300], dtype="int64")

        _FaissAdapter.insert_batch(vectors, ids)

        mock_index.add_with_ids.assert_called_once()
        mock_fm.save_index.assert_called_once()

    @patch("backend.app.importer.vector_writer.faiss_manager")
    def test_insert_batch_failure(self, mock_fm):
        """FAISS insertion failure propagates as exception."""
        mock_index = MagicMock()
        mock_index.add_with_ids.side_effect = RuntimeError("FAISS error")
        mock_fm.index = mock_index
        mock_fm._check_faiss = MagicMock()

        with pytest.raises(RuntimeError, match="FAISS error"):
            _FaissAdapter.insert_batch(
                np.random.rand(1, 384).astype("float32"),
                np.array([1], dtype="int64"),
            )

    @patch("backend.app.importer.vector_writer.faiss_manager")
    def test_get_total_vectors(self, mock_fm):
        """Returns ntotal from the index."""
        mock_index = MagicMock()
        mock_index.ntotal = 42
        mock_fm.index = mock_index
        assert _FaissAdapter.get_total_vectors() == 42

    @patch("backend.app.importer.vector_writer.faiss_manager")
    def test_get_total_vectors_no_index(self, mock_fm):
        """Returns 0 when index is None."""
        mock_fm.index = None
        assert _FaissAdapter.get_total_vectors() == 0


# ---------------------------------------------------------------------------
# VectorWriter integration tests
# ---------------------------------------------------------------------------

class TestVectorWriter:
    @pytest.fixture
    def mock_session(self):
        session = AsyncMock()
        session.add = MagicMock()
        session.flush = AsyncMock()
        session.commit = AsyncMock()
        session.rollback = AsyncMock()
        return session

    @pytest.fixture
    def sample_data(self):
        ids = [uuid.uuid4() for _ in range(3)]
        profiles = [
            {
                "candidate_summary": f"Developer {i}",
                "technical_skills": ["Python"],
                "technologies": ["FastAPI"],
                "experience": [{"title": f"Role {i}"}],
            }
            for i in range(3)
        ]
        return ids, profiles

    @pytest.mark.asyncio
    @patch("backend.app.importer.vector_writer._FaissAdapter.insert_batch")
    @patch("backend.app.importer.vector_writer._EmbeddingAdapter.generate_batch")
    @patch("backend.app.importer.vector_writer.embedding_generator")
    async def test_successful_batch(self, mock_gen, mock_embed, mock_faiss, mock_session, sample_data):
        """Full pipeline: embed → FAISS → metadata → commit."""
        ids, profiles = sample_data
        mock_gen.model_name = "all-MiniLM-L6-v2"
        mock_embed.return_value = np.random.rand(3, 384).astype("float32")

        writer = VectorWriter(mock_session)
        result = await writer.process_batch(ids, profiles)

        assert result.embeddings_generated == 3
        assert result.faiss_inserts == 3
        assert result.metadata_inserts == 3
        assert result.embedding_failures == 0
        assert result.faiss_failures == 0
        assert result.metadata_failures == 0
        mock_session.commit.assert_called_once()

    @pytest.mark.asyncio
    @patch("backend.app.importer.vector_writer._EmbeddingAdapter.generate_batch")
    @patch("backend.app.importer.vector_writer.embedding_generator")
    async def test_embedding_failure_preserves_candidates(self, mock_gen, mock_embed, mock_session, sample_data):
        """On embedding failure, no FAISS or metadata work is done."""
        ids, profiles = sample_data
        mock_embed.side_effect = RuntimeError("Model crashed")

        writer = VectorWriter(mock_session)
        result = await writer.process_batch(ids, profiles)

        assert result.embedding_failures == 3
        assert result.faiss_inserts == 0
        assert result.metadata_inserts == 0
        mock_session.commit.assert_not_called()

    @pytest.mark.asyncio
    @patch("backend.app.importer.vector_writer._FaissAdapter.insert_batch")
    @patch("backend.app.importer.vector_writer._EmbeddingAdapter.generate_batch")
    @patch("backend.app.importer.vector_writer.embedding_generator")
    async def test_faiss_failure_preserves_candidates(self, mock_gen, mock_embed, mock_faiss, mock_session, sample_data):
        """On FAISS failure, embeddings succeeded but no metadata is written."""
        ids, profiles = sample_data
        mock_gen.model_name = "all-MiniLM-L6-v2"
        mock_embed.return_value = np.random.rand(3, 384).astype("float32")
        mock_faiss.side_effect = RuntimeError("FAISS disk error")

        writer = VectorWriter(mock_session)
        result = await writer.process_batch(ids, profiles)

        assert result.embeddings_generated == 3
        assert result.faiss_failures == 3
        assert result.metadata_inserts == 0
        mock_session.commit.assert_not_called()

    @pytest.mark.asyncio
    @patch("backend.app.importer.vector_writer._FaissAdapter.insert_batch")
    @patch("backend.app.importer.vector_writer._EmbeddingAdapter.generate_batch")
    @patch("backend.app.importer.vector_writer.embedding_generator")
    async def test_metadata_failure_rollback(self, mock_gen, mock_embed, mock_faiss, mock_session, sample_data):
        """On metadata failure, rollback is called but FAISS vectors remain."""
        ids, profiles = sample_data
        mock_gen.model_name = "all-MiniLM-L6-v2"
        mock_embed.return_value = np.random.rand(3, 384).astype("float32")
        mock_session.flush.side_effect = RuntimeError("DB constraint")

        writer = VectorWriter(mock_session)
        result = await writer.process_batch(ids, profiles)

        assert result.embeddings_generated == 3
        assert result.faiss_inserts == 3
        assert result.metadata_failures == 3
        mock_session.rollback.assert_called_once()

    @pytest.mark.asyncio
    async def test_empty_batch(self, mock_session):
        """Empty input returns zero-stats result immediately."""
        writer = VectorWriter(mock_session)
        result = await writer.process_batch([], [])

        assert result.total == 0
        assert result.embeddings_generated == 0
        mock_session.commit.assert_not_called()
