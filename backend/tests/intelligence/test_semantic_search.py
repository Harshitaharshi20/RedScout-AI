"""
Phase 12 — Semantic Search Integration Tests

Tests the complete FAISS-powered semantic search pipeline:
embedding generation → FAISS search → metadata lookup → candidate fetch → ranking.
"""
import uuid
import pytest
import numpy as np
from unittest.mock import AsyncMock, MagicMock, patch, PropertyMock
from typing import List, Dict

from backend.app.intelligence.pipeline.candidate_pipeline import CandidatePipeline
from backend.app.intelligence.retrieval.semantic_retriever import SemanticRetriever
from backend.app.intelligence.ranking.ranking_engine import RankingEngine
from backend.app.models.enums import TargetType


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

@pytest.fixture
def pipeline():
    return CandidatePipeline()


@pytest.fixture
def org_id():
    return uuid.uuid4()


@pytest.fixture
def job_id():
    return uuid.uuid4()


@pytest.fixture
def candidate_ids():
    return [uuid.uuid4() for _ in range(5)]


@pytest.fixture
def job_profile():
    return {
        "job_summary": "Senior Python Backend Developer",
        "required_skills": ["Python", "FastAPI", "PostgreSQL"],
        "preferred_skills": ["Docker", "Kubernetes"],
        "experience_level": "Senior",
        "technologies": ["Python", "FastAPI"],
        "soft_skills": ["Communication"],
    }


@pytest.fixture
def candidate_profiles():
    """Generate 5 distinct candidate profiles with varying skill overlap."""
    base_skills = [
        ["Python", "FastAPI", "Docker", "PostgreSQL"],
        ["Python", "Django", "MySQL"],
        ["Java", "Spring", "PostgreSQL"],
        ["Python", "FastAPI", "Kubernetes", "PostgreSQL", "Redis"],
        ["Go", "gRPC", "MongoDB"],
    ]
    profiles = []
    for i, skills in enumerate(base_skills):
        profiles.append({
            "candidate_summary": f"Candidate {i} summary",
            "technical_skills": skills,
            "technologies": skills[:2],
            "experience": [{"title": f"Developer {i}", "company": f"Corp {i}"}],
            "education": [{"degree": "BS CS"}],
            "projects": [f"Project {i}"],
            "certifications": [],
            "languages": ["English"],
            "soft_skills": ["Communication"] if i % 2 == 0 else [],
        })
    return profiles


def _make_mock_candidate(cand_id, profile, org_id, name=None):
    """Create a mock Candidate ORM object."""
    cand = MagicMock()
    cand.id = cand_id
    cand.name = name or f"Candidate-{str(cand_id)[:8]}"
    cand.structured_profile = profile
    cand.organization_id = org_id
    cand.deleted_at = None
    return cand


def _make_mock_job(job_id, org_id, profile):
    """Create a mock Job ORM object."""
    job = MagicMock()
    job.id = job_id
    job.organization_id = org_id
    job.structured_requirements = profile
    return job


# ---------------------------------------------------------------------------
# Test: Embedding Generation
# ---------------------------------------------------------------------------

class TestEmbeddingGeneration:
    """Tests that embedding generation produces valid vectors."""

    def test_embedding_returns_correct_shape(self, mock_embedding_generator):
        """EmbeddingGenerator.generate() should return a 384-dim float32 vector."""
        from backend.app.intelligence.embeddings.embedding_generator import embedding_generator
        result = embedding_generator.generate("Senior Python Developer")
        assert isinstance(result, np.ndarray)
        assert result.shape == (384,)
        assert result.dtype == np.float32

    def test_generate_for_job_uses_profile_fields(self, mock_embedding_generator):
        """generate_for_job should call generate with concatenated profile fields."""
        from backend.app.intelligence.embeddings.embedding_generator import embedding_generator
        profile = {
            "job_summary": "Backend role",
            "required_skills": ["Python", "FastAPI"],
            "technologies": ["Docker"],
            "experience_level": "Senior",
        }
        result = embedding_generator.generate_for_job(profile)
        assert isinstance(result, np.ndarray)
        mock_embedding_generator.assert_called()


# ---------------------------------------------------------------------------
# Test: FAISS Retrieval
# ---------------------------------------------------------------------------

class TestFAISSRetrieval:
    """Tests the SemanticRetriever wrapper around FAISS search."""

    def test_retrieve_returns_results(self):
        """SemanticRetriever.retrieve() returns (idx, dist) pairs."""
        mock_distances = np.array([0.95, 0.90, 0.85])
        mock_indices = np.array([100, 200, 300])

        with patch(
            "backend.app.intelligence.retrieval.semantic_retriever.faiss_manager"
        ) as mock_fm:
            mock_fm.search.return_value = (mock_distances, mock_indices)
            retriever = SemanticRetriever()
            results = retriever.retrieve(np.zeros(384, dtype=np.float32), top_k=3)

        assert len(results) == 3
        assert results[0] == (100, 0.95)
        assert results[1] == (200, 0.90)
        assert results[2] == (300, 0.85)

    def test_retrieve_filters_negative_indices(self):
        """FAISS returns -1 for missing entries — these should be filtered."""
        mock_distances = np.array([0.9, 0.0])
        mock_indices = np.array([100, -1])

        with patch(
            "backend.app.intelligence.retrieval.semantic_retriever.faiss_manager"
        ) as mock_fm:
            mock_fm.search.return_value = (mock_distances, mock_indices)
            retriever = SemanticRetriever()
            results = retriever.retrieve(np.zeros(384, dtype=np.float32), top_k=2)

        assert len(results) == 1
        assert results[0] == (100, 0.9)

    def test_retrieve_empty_index(self):
        """Empty FAISS index should return empty results."""
        with patch(
            "backend.app.intelligence.retrieval.semantic_retriever.faiss_manager"
        ) as mock_fm:
            mock_fm.search.return_value = (np.array([]), np.array([]))
            retriever = SemanticRetriever()
            results = retriever.retrieve(np.zeros(384, dtype=np.float32), top_k=10)

        assert results == []


# ---------------------------------------------------------------------------
# Test: Metadata Lookup
# ---------------------------------------------------------------------------

class TestMetadataLookup:
    """Tests the EmbeddingMetadata FAISS ID → UUID mapping."""

    @pytest.mark.asyncio
    async def test_maps_faiss_ids_to_uuids(self):
        """Metadata lookup should return a dict of {faiss_id: candidate_uuid}."""
        from backend.app.repositories.embedding_metadata import EmbeddingMetadataRepository

        cand1_uuid = uuid.uuid4()
        cand2_uuid = uuid.uuid4()

        # Mock the DB session and query result
        mock_db = AsyncMock()
        mock_result = MagicMock()
        mock_result.all.return_value = [
            ("100", cand1_uuid),
            ("200", cand2_uuid),
        ]
        mock_db.execute.return_value = mock_result

        repo = EmbeddingMetadataRepository()
        mapping = await repo.get_target_ids_by_faiss_ids(
            mock_db, [100, 200], TargetType.CANDIDATE
        )

        assert len(mapping) == 2
        assert mapping[100] == cand1_uuid
        assert mapping[200] == cand2_uuid

    @pytest.mark.asyncio
    async def test_empty_faiss_ids_returns_empty(self):
        """Empty input should return empty dict without DB query."""
        from backend.app.repositories.embedding_metadata import EmbeddingMetadataRepository

        mock_db = AsyncMock()
        repo = EmbeddingMetadataRepository()
        mapping = await repo.get_target_ids_by_faiss_ids(
            mock_db, [], TargetType.CANDIDATE
        )

        assert mapping == {}
        mock_db.execute.assert_not_called()

    @pytest.mark.asyncio
    async def test_missing_metadata_returns_partial(self):
        """If some FAISS IDs have no metadata, only matched ones are returned."""
        from backend.app.repositories.embedding_metadata import EmbeddingMetadataRepository

        cand_uuid = uuid.uuid4()
        mock_db = AsyncMock()
        mock_result = MagicMock()
        # Only 1 of 3 IDs found
        mock_result.all.return_value = [("100", cand_uuid)]
        mock_db.execute.return_value = mock_result

        repo = EmbeddingMetadataRepository()
        mapping = await repo.get_target_ids_by_faiss_ids(
            mock_db, [100, 200, 300], TargetType.CANDIDATE
        )

        assert len(mapping) == 1
        assert 100 in mapping
        assert 200 not in mapping
        assert 300 not in mapping


# ---------------------------------------------------------------------------
# Test: Batch Candidate Retrieval
# ---------------------------------------------------------------------------

class TestBatchCandidateRetrieval:
    """Tests the batch candidate fetch with tenant isolation."""

    @pytest.mark.asyncio
    async def test_get_by_ids_returns_matching(self):
        """get_by_ids should fetch candidates matching IDs and org_id."""
        from backend.app.repositories.candidate import CandidateRepository

        org = uuid.uuid4()
        cid1, cid2 = uuid.uuid4(), uuid.uuid4()

        mock_cand1 = _make_mock_candidate(cid1, {"technical_skills": ["Python"]}, org)
        mock_cand2 = _make_mock_candidate(cid2, {"technical_skills": ["Java"]}, org)

        mock_db = AsyncMock()
        mock_result = MagicMock()
        mock_result.scalars.return_value.all.return_value = [mock_cand1, mock_cand2]
        mock_db.execute.return_value = mock_result

        repo = CandidateRepository()
        candidates = await repo.get_by_ids(mock_db, org, [cid1, cid2])

        assert len(candidates) == 2
        mock_db.execute.assert_called_once()

    @pytest.mark.asyncio
    async def test_get_by_ids_empty_list(self):
        """Empty candidate_ids should return empty list without DB query."""
        from backend.app.repositories.candidate import CandidateRepository

        mock_db = AsyncMock()
        repo = CandidateRepository()
        result = await repo.get_by_ids(mock_db, uuid.uuid4(), [])

        assert result == []
        mock_db.execute.assert_not_called()


# ---------------------------------------------------------------------------
# Test: Ranking Receives Real Similarity
# ---------------------------------------------------------------------------

class TestRankingWithRealSimilarity:
    """Validates that ranking engine receives varying FAISS similarity scores."""

    def test_different_similarities_produce_different_scores(self):
        """Same candidate profile with different semantic scores should yield different overall scores."""
        engine = RankingEngine()
        profile = {
            "technical_skills": ["Python", "FastAPI"],
            "experience": [{"title": "Dev"}],
            "education": [{"degree": "BS"}],
            "projects": ["P1"],
            "certifications": [],
            "languages": ["English"],
            "soft_skills": ["Communication"],
        }
        job = {
            "required_skills": ["Python", "FastAPI"],
            "soft_skills": ["Communication"],
        }

        result_high = engine.score(job, profile, semantic_similarity=0.99)
        result_low = engine.score(job, profile, semantic_similarity=0.10)

        assert result_high.overall_score > result_low.overall_score
        assert result_high.breakdown.semantic_score == 0.99
        assert result_low.breakdown.semantic_score == 0.10


# ---------------------------------------------------------------------------
# Test: Ordering Preserved
# ---------------------------------------------------------------------------

class TestFAISSOrderingPreserved:
    """Verifies that FAISS similarity ordering is restored after SQL IN(...)."""

    @pytest.mark.asyncio
    async def test_faiss_order_restored_after_sql(self, pipeline, org_id, job_id):
        """Candidates should be ordered by FAISS similarity, not SQL order."""
        cids = [uuid.uuid4() for _ in range(3)]
        profiles = [
            {"candidate_summary": "C0", "technical_skills": ["Python"], "technologies": [], "experience": [], "soft_skills": []},
            {"candidate_summary": "C1", "technical_skills": ["Java"],   "technologies": [], "experience": [], "soft_skills": []},
            {"candidate_summary": "C2", "technical_skills": ["Go"],     "technologies": [], "experience": [], "soft_skills": []},
        ]

        # FAISS returns in order: cids[2] (0.99), cids[0] (0.80), cids[1] (0.60)
        # But SQL might return in any order
        faiss_results = [(300, 0.99), (100, 0.80), (200, 0.60)]
        faiss_to_uuid = {300: cids[2], 100: cids[0], 200: cids[1]}

        # Mock candidates returned from SQL in arbitrary order
        mock_cands = [
            _make_mock_candidate(cids[1], profiles[1], org_id, "C1"),
            _make_mock_candidate(cids[0], profiles[0], org_id, "C0"),
            _make_mock_candidate(cids[2], profiles[2], org_id, "C2"),
        ]

        mock_db = AsyncMock()

        with patch.multiple(
            "backend.app.intelligence.pipeline.candidate_pipeline",
            semantic_retriever=MagicMock(retrieve=MagicMock(return_value=faiss_results)),
            embedding_meta_repo=AsyncMock(
                get_target_ids_by_faiss_ids=AsyncMock(return_value=faiss_to_uuid)
            ),
            candidate_repo=AsyncMock(get_by_ids=AsyncMock(return_value=mock_cands)),
        ):
            result = await pipeline._faiss_retrieval(
                mock_db, np.zeros(384, dtype=np.float32), org_id, pool_size=50
            )

        # Should be sorted by similarity: 0.99, 0.80, 0.60
        assert len(result) == 3
        assert result[0][1] == 0.99  # cids[2]
        assert result[1][1] == 0.80  # cids[0]
        assert result[2][1] == 0.60  # cids[1]


# ---------------------------------------------------------------------------
# Test: Empty / Missing FAISS
# ---------------------------------------------------------------------------

class TestEmptyAndMissingFAISS:
    """Tests fallback behavior when FAISS is unavailable."""

    @pytest.mark.asyncio
    async def test_empty_faiss_triggers_fallback(self, pipeline, org_id, job_id, job_profile):
        """Empty FAISS index should trigger DB fallback."""
        mock_job = _make_mock_job(job_id, org_id, job_profile)
        mock_cand = _make_mock_candidate(
            uuid.uuid4(),
            {"candidate_summary": "Test", "technical_skills": ["Python"],
             "technologies": [], "experience": [], "education": [],
             "projects": [], "certifications": [], "languages": [],
             "soft_skills": []},
            org_id, "Fallback Candidate"
        )
        mock_db = AsyncMock()

        with patch.multiple(
            "backend.app.intelligence.pipeline.candidate_pipeline",
            job_repo=AsyncMock(get_by_id_and_org=AsyncMock(return_value=mock_job)),
            semantic_retriever=MagicMock(retrieve=MagicMock(return_value=[])),
            candidate_repo=AsyncMock(
                list_candidates=AsyncMock(return_value=([mock_cand], 1)),
                get_by_ids=AsyncMock(return_value=[]),
            ),
            embedding_meta_repo=AsyncMock(
                get_target_ids_by_faiss_ids=AsyncMock(return_value={})
            ),
            hidden_talent_engine=AsyncMock(generate=AsyncMock(return_value=None)),
            explanation_engine=AsyncMock(generate=AsyncMock(return_value=None)),
        ):
            results = await pipeline.match_candidates(mock_db, job_id, org_id, top_k=10)

        # Should have fallen back and returned the DB candidate
        assert len(results) == 1
        assert results[0].ranking.breakdown.semantic_score == 0.85  # fallback value

    @pytest.mark.asyncio
    async def test_faiss_exception_triggers_fallback(self, pipeline, org_id, job_id, job_profile):
        """FAISS RuntimeError should trigger graceful fallback."""
        mock_job = _make_mock_job(job_id, org_id, job_profile)
        mock_cand = _make_mock_candidate(
            uuid.uuid4(),
            {"candidate_summary": "Test", "technical_skills": ["Python"],
             "technologies": [], "experience": [], "education": [],
             "projects": [], "certifications": [], "languages": [],
             "soft_skills": []},
            org_id, "Fallback Candidate"
        )
        mock_db = AsyncMock()

        with patch.multiple(
            "backend.app.intelligence.pipeline.candidate_pipeline",
            job_repo=AsyncMock(get_by_id_and_org=AsyncMock(return_value=mock_job)),
            semantic_retriever=MagicMock(
                retrieve=MagicMock(side_effect=RuntimeError("FAISS not installed"))
            ),
            candidate_repo=AsyncMock(
                list_candidates=AsyncMock(return_value=([mock_cand], 1)),
                get_by_ids=AsyncMock(return_value=[]),
            ),
            embedding_meta_repo=AsyncMock(
                get_target_ids_by_faiss_ids=AsyncMock(return_value={})
            ),
            hidden_talent_engine=AsyncMock(generate=AsyncMock(return_value=None)),
            explanation_engine=AsyncMock(generate=AsyncMock(return_value=None)),
        ):
            results = await pipeline.match_candidates(mock_db, job_id, org_id, top_k=10)

        # Should fall back to DB retrieval, not crash
        assert len(results) == 1

    @pytest.mark.asyncio
    async def test_missing_faiss_index_returns_empty(self, pipeline, org_id):
        """Missing FAISS vectors should return empty from _faiss_retrieval."""
        mock_db = AsyncMock()

        with patch(
            "backend.app.intelligence.pipeline.candidate_pipeline.semantic_retriever"
        ) as mock_sr:
            mock_sr.retrieve.return_value = []
            result = await pipeline._faiss_retrieval(
                mock_db, np.zeros(384, dtype=np.float32), org_id, pool_size=50
            )

        assert result == []


# ---------------------------------------------------------------------------
# Test: Missing Metadata
# ---------------------------------------------------------------------------

class TestMissingMetadata:
    """Tests behavior when FAISS IDs have no matching metadata."""

    @pytest.mark.asyncio
    async def test_no_metadata_returns_empty(self, pipeline, org_id):
        """If metadata lookup returns nothing, _faiss_retrieval returns empty."""
        mock_db = AsyncMock()

        with patch.multiple(
            "backend.app.intelligence.pipeline.candidate_pipeline",
            semantic_retriever=MagicMock(
                retrieve=MagicMock(return_value=[(100, 0.95), (200, 0.90)])
            ),
            embedding_meta_repo=AsyncMock(
                get_target_ids_by_faiss_ids=AsyncMock(return_value={})
            ),
        ):
            result = await pipeline._faiss_retrieval(
                mock_db, np.zeros(384, dtype=np.float32), org_id, pool_size=50
            )

        assert result == []


# ---------------------------------------------------------------------------
# Test: Tenant Isolation
# ---------------------------------------------------------------------------

class TestTenantIsolation:
    """Verifies candidates from other orgs are not returned."""

    @pytest.mark.asyncio
    async def test_other_org_candidates_excluded(self, pipeline, org_id, job_id, job_profile):
        """Candidates from different org should not appear in results."""
        other_org = uuid.uuid4()
        cid = uuid.uuid4()

        faiss_results = [(100, 0.95)]
        faiss_to_uuid = {100: cid}

        mock_job = _make_mock_job(job_id, org_id, job_profile)
        mock_db = AsyncMock()

        with patch.multiple(
            "backend.app.intelligence.pipeline.candidate_pipeline",
            job_repo=AsyncMock(get_by_id_and_org=AsyncMock(return_value=mock_job)),
            semantic_retriever=MagicMock(retrieve=MagicMock(return_value=faiss_results)),
            embedding_meta_repo=AsyncMock(
                get_target_ids_by_faiss_ids=AsyncMock(return_value=faiss_to_uuid)
            ),
            # Batch fetch returns empty because candidate belongs to different org
            candidate_repo=AsyncMock(
                get_by_ids=AsyncMock(return_value=[]),
                list_candidates=AsyncMock(return_value=([], 0)),
            ),
            hidden_talent_engine=AsyncMock(generate=AsyncMock(return_value=None)),
            explanation_engine=AsyncMock(generate=AsyncMock(return_value=None)),
        ):
            results = await pipeline.match_candidates(mock_db, job_id, org_id, top_k=10)

        assert len(results) == 0


# ---------------------------------------------------------------------------
# Test: Duplicate FAISS IDs
# ---------------------------------------------------------------------------

class TestDuplicateFAISSIds:
    """Tests handling of duplicate FAISS IDs in results."""

    @pytest.mark.asyncio
    async def test_duplicate_ids_deduplicated(self, pipeline, org_id):
        """Duplicate FAISS IDs should be handled via dict dedup."""
        cid = uuid.uuid4()
        mock_db = AsyncMock()
        mock_cand = _make_mock_candidate(
            cid,
            {"candidate_summary": "Dup", "technical_skills": ["Python"],
             "technologies": [], "experience": [], "soft_skills": []},
            org_id,
        )

        # FAISS returns same ID twice (shouldn't happen but should handle)
        faiss_results = [(100, 0.95), (100, 0.90)]
        faiss_to_uuid = {100: cid}

        with patch.multiple(
            "backend.app.intelligence.pipeline.candidate_pipeline",
            semantic_retriever=MagicMock(retrieve=MagicMock(return_value=faiss_results)),
            embedding_meta_repo=AsyncMock(
                get_target_ids_by_faiss_ids=AsyncMock(return_value=faiss_to_uuid)
            ),
            candidate_repo=AsyncMock(get_by_ids=AsyncMock(return_value=[mock_cand])),
        ):
            result = await pipeline._faiss_retrieval(
                mock_db, np.zeros(384, dtype=np.float32), org_id, pool_size=50
            )

        # Should have 1 candidate, not 2
        assert len(result) == 1


# ---------------------------------------------------------------------------
# Test: Full Pipeline End-to-End
# ---------------------------------------------------------------------------

class TestFullPipeline:
    """End-to-end pipeline test: job → FAISS → metadata → fetch → rank."""

    @pytest.mark.asyncio
    async def test_full_faiss_pipeline(self, pipeline, org_id, job_id, job_profile, candidate_profiles):
        """Complete pipeline should produce ranked results with real similarity."""
        cids = [uuid.uuid4() for _ in range(3)]
        # Simulate FAISS returning 3 candidates with different similarities
        faiss_results = [(1001, 0.95), (1002, 0.70), (1003, 0.50)]
        faiss_to_uuid = {1001: cids[0], 1002: cids[1], 1003: cids[2]}

        mock_cands = [
            _make_mock_candidate(cids[i], candidate_profiles[i], org_id, f"Cand-{i}")
            for i in range(3)
        ]
        mock_job = _make_mock_job(job_id, org_id, job_profile)
        mock_db = AsyncMock()

        with patch.multiple(
            "backend.app.intelligence.pipeline.candidate_pipeline",
            job_repo=AsyncMock(get_by_id_and_org=AsyncMock(return_value=mock_job)),
            semantic_retriever=MagicMock(retrieve=MagicMock(return_value=faiss_results)),
            embedding_meta_repo=AsyncMock(
                get_target_ids_by_faiss_ids=AsyncMock(return_value=faiss_to_uuid)
            ),
            candidate_repo=AsyncMock(get_by_ids=AsyncMock(return_value=mock_cands)),
            hidden_talent_engine=AsyncMock(generate=AsyncMock(return_value=None)),
            explanation_engine=AsyncMock(generate=AsyncMock(return_value=None)),
        ):
            results = await pipeline.match_candidates(mock_db, job_id, org_id, top_k=10)

        assert len(results) == 3
        # Verify semantic scores are REAL (not all 0.85)
        scores = [r.ranking.breakdown.semantic_score for r in results]
        assert 0.95 in scores
        assert 0.70 in scores
        assert 0.50 in scores
        # Verify results are sorted by overall_score descending
        overall_scores = [r.ranking.overall_score for r in results]
        assert overall_scores == sorted(overall_scores, reverse=True)


# ---------------------------------------------------------------------------
# Test: API Regression
# ---------------------------------------------------------------------------

class TestAPIRegression:
    """Ensures the pipeline API contract hasn't changed."""

    @pytest.mark.asyncio
    async def test_match_candidates_returns_list_of_match_output(self, pipeline, org_id, job_id, job_profile):
        """match_candidates() should return List[CandidateMatchOutput]."""
        from backend.app.intelligence.types.intelligence_types import CandidateMatchOutput

        cid = uuid.uuid4()
        faiss_results = [(100, 0.88)]
        faiss_to_uuid = {100: cid}
        mock_cand = _make_mock_candidate(
            cid,
            {"candidate_summary": "API test", "technical_skills": ["Python"],
             "technologies": [], "experience": [{"title": "Dev"}],
             "education": [{"degree": "BS"}], "projects": [],
             "certifications": [], "languages": [], "soft_skills": []},
            org_id, "API Candidate"
        )
        mock_job = _make_mock_job(job_id, org_id, job_profile)
        mock_db = AsyncMock()

        with patch.multiple(
            "backend.app.intelligence.pipeline.candidate_pipeline",
            job_repo=AsyncMock(get_by_id_and_org=AsyncMock(return_value=mock_job)),
            semantic_retriever=MagicMock(retrieve=MagicMock(return_value=faiss_results)),
            embedding_meta_repo=AsyncMock(
                get_target_ids_by_faiss_ids=AsyncMock(return_value=faiss_to_uuid)
            ),
            candidate_repo=AsyncMock(get_by_ids=AsyncMock(return_value=[mock_cand])),
            hidden_talent_engine=AsyncMock(generate=AsyncMock(return_value=None)),
            explanation_engine=AsyncMock(generate=AsyncMock(return_value=None)),
        ):
            results = await pipeline.match_candidates(mock_db, job_id, org_id, top_k=10)

        assert isinstance(results, list)
        assert all(isinstance(r, CandidateMatchOutput) for r in results)
        # Check essential fields are present
        r = results[0]
        assert r.candidate_id == str(cid)
        assert r.candidate_name == "API Candidate"
        assert r.ranking is not None
        assert r.ranking.breakdown is not None
        assert r.ranking.breakdown.semantic_score == 0.88

    @pytest.mark.asyncio
    async def test_missing_job_returns_empty(self, pipeline, org_id, job_id):
        """Missing job should return empty list, not crash."""
        mock_db = AsyncMock()

        with patch(
            "backend.app.intelligence.pipeline.candidate_pipeline.job_repo"
        ) as mock_jr:
            mock_jr.get_by_id_and_org = AsyncMock(return_value=None)
            results = await pipeline.match_candidates(mock_db, job_id, org_id)

        assert results == []
