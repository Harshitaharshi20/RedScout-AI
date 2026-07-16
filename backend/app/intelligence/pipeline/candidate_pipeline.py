import uuid
import time
import logging
from typing import List, Dict, Any, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.intelligence.embeddings.embedding_generator import embedding_generator
from backend.app.intelligence.retrieval.semantic_retriever import semantic_retriever
from backend.app.intelligence.ranking.ranking_engine import ranking_engine
from backend.app.intelligence.hidden_talent.hidden_talent_engine import hidden_talent_engine
from backend.app.intelligence.explainability.explanation_engine import explanation_engine
from backend.app.intelligence.metrics.intelligence_metrics import intelligence_metrics
from backend.app.intelligence.types.intelligence_types import CandidateMatchOutput
from backend.app.repositories.job import job_repo
from backend.app.repositories.candidate import candidate_repo
from backend.app.repositories.embedding_metadata import embedding_meta_repo
from backend.app.models.enums import TargetType
from backend.app.core.settings import settings

logger = logging.getLogger(__name__)

class CandidatePipeline:
    async def match_candidates(self, db: AsyncSession, job_id: uuid.UUID, org_id: uuid.UUID, top_k: int = 10) -> List[CandidateMatchOutput]:
        start_time = time.time()
        
        # 1. Fetch Job
        job = await job_repo.get_by_id_and_org(db, job_id, org_id)
        if not job or not job.structured_requirements:
            logger.warning(f"Job {job_id} not found or missing structured profile")
            return []
            
        job_profile = job.structured_requirements

        # 2. Generate Job Embedding
        job_vector = embedding_generator.generate_for_job(job_profile)

        # 3. Attempt FAISS-powered semantic retrieval
        faiss_pool_size = settings.FAISS_RETRIEVAL_POOL
        candidates_with_similarity = await self._faiss_retrieval(
            db, job_vector, org_id, faiss_pool_size
        )

        # 4. Fallback to DB retrieval if FAISS returned nothing
        if not candidates_with_similarity:
            logger.warning(
                "FAISS retrieval returned no results — falling back to DB retrieval"
            )
            candidates_with_similarity = await self._db_fallback_retrieval(db, org_id)

        if not candidates_with_similarity:
            logger.info("No candidates available for matching")
            return []

        # 5. Ranking, Hidden Talent, Explainability
        results = []
        for cand, semantic_sim in candidates_with_similarity:
            cand_profile = cand.structured_profile
            
            # Ranking
            ranking_result = ranking_engine.score(job_profile, cand_profile, semantic_sim)
            
            # Hidden Talent
            hidden_talent = await hidden_talent_engine.generate(job_profile, cand_profile)
            if hidden_talent:
                ranking_result.overall_score += hidden_talent.hidden_talent_bonus
                ranking_result.breakdown.hidden_talent_bonus = hidden_talent.hidden_talent_bonus
                ranking_result.breakdown.hidden_talent_reason = hidden_talent.reasoning
                ranking_result.breakdown.hidden_talent_skills = hidden_talent.transferable_skills + hidden_talent.adjacent_skills
                
            # Explainability
            explanation = await explanation_engine.generate(job_profile, cand_profile, ranking_result.model_dump())
            
            output = CandidateMatchOutput(
                candidate_id=str(cand.id),
                candidate_name=cand.name,
                ranking=ranking_result,
                hidden_talent=hidden_talent,
                explanation=explanation
            )
            results.append(output)
            
            # Record Metrics
            intelligence_metrics.record_pipeline(
                similarity=semantic_sim,
                ranking_score=ranking_result.overall_score,
                hidden_talent_bonus=hidden_talent.hidden_talent_bonus if hidden_talent else 0.0,
                pipeline_time=time.time() - start_time
            )
            
        # Sort by overall score descending
        results.sort(key=lambda x: x.ranking.overall_score, reverse=True)
        return results[:top_k]

    async def _faiss_retrieval(
        self,
        db: AsyncSession,
        job_vector,
        org_id: uuid.UUID,
        pool_size: int,
    ) -> List[Tuple[Any, float]]:
        """
        FAISS-powered retrieval pipeline:
        1. SemanticRetriever.retrieve() → (faiss_id, similarity) pairs
        2. EmbeddingMetadata lookup → faiss_id → candidate UUID
        3. Batch candidate fetch by UUIDs (with org_id tenant isolation)
        4. Restore FAISS similarity ordering

        Returns:
            List of (Candidate, similarity_score) tuples in FAISS rank order.
            Empty list if FAISS is unavailable, empty, or errors occur.
        """
        try:
            # Step 1: FAISS Search
            faiss_results = semantic_retriever.retrieve(job_vector, top_k=pool_size)
            if not faiss_results:
                logger.info("FAISS search returned empty results")
                return []

            faiss_ids = [idx for idx, _ in faiss_results]
            similarity_map_by_faiss: Dict[int, float] = {
                idx: score for idx, score in faiss_results
            }

            # Step 2: Map FAISS IDs → Candidate UUIDs
            faiss_to_uuid = await embedding_meta_repo.get_target_ids_by_faiss_ids(
                db, faiss_ids, TargetType.CANDIDATE
            )
            if not faiss_to_uuid:
                logger.warning(
                    f"No EmbeddingMetadata found for {len(faiss_ids)} FAISS IDs"
                )
                return []

            # Build similarity_map keyed by candidate UUID
            similarity_map: Dict[uuid.UUID, float] = {}
            for fid, cand_uuid in faiss_to_uuid.items():
                similarity_map[cand_uuid] = similarity_map_by_faiss.get(fid, 0.0)

            candidate_uuids = list(similarity_map.keys())

            # Step 3: Batch fetch candidates (single SQL query, tenant-isolated)
            candidates = await candidate_repo.get_by_ids(db, org_id, candidate_uuids)
            if not candidates:
                logger.warning(
                    f"No candidates found in DB for {len(candidate_uuids)} UUIDs "
                    f"(org_id={org_id})"
                )
                return []

            # Step 4: Restore FAISS ordering using similarity_map
            # Filter to candidates that have structured profiles
            result = []
            for cand in candidates:
                if cand.structured_profile:
                    sim = similarity_map.get(cand.id, 0.0)
                    result.append((cand, sim))

            # Sort by similarity descending (preserving FAISS rank order)
            result.sort(key=lambda x: x[1], reverse=True)

            logger.info(
                f"FAISS retrieval: {len(faiss_results)} FAISS hits → "
                f"{len(faiss_to_uuid)} metadata matches → "
                f"{len(candidates)} DB candidates → "
                f"{len(result)} with profiles"
            )
            return result

        except Exception as e:
            logger.error(f"FAISS retrieval failed: {e}", exc_info=True)
            return []

    async def _db_fallback_retrieval(
        self, db: AsyncSession, org_id: uuid.UUID
    ) -> List[Tuple[Any, float]]:
        """
        Legacy fallback: fetch all tenant candidates from PostgreSQL.
        Uses a default similarity of 0.85 since no FAISS data is available.
        """
        tenant_candidates, _ = await candidate_repo.list_candidates(db, org_id)
        result = []
        for cand in tenant_candidates:
            if cand.structured_profile:
                result.append((cand, 0.85))
        logger.info(
            f"DB fallback retrieval: {len(result)} candidates with profiles"
        )
        return result

candidate_pipeline = CandidatePipeline()

