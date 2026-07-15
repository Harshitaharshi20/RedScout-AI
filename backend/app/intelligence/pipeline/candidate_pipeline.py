import uuid
import time
import logging
from typing import List, Dict, Any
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

        # 2. Embedding & Retrieval
        job_vector = embedding_generator.generate_for_job(job_profile)
        # Note: In a production system, we filter FAISS by org_id. 
        # For MVP, we will fetch candidates and filter dynamically, or rely on isolated FAISS indexes per tenant.
        # Assuming our FAISS IDs map to integer PKs or we map them dynamically.
        # Here we mock the semantic retrieval by fetching all tenant candidates and scoring them.
        
        # Fallback to DB retrieval for robust tenant isolation in MVP
        tenant_candidates, _ = await candidate_repo.list_candidates(db, org_id)
        tenant_candidates = [c for c in tenant_candidates if c.structured_profile]
        
        results = []
        for cand in tenant_candidates:
            cand_profile = cand.structured_profile
            
            # Simulated Semantic Score (In prod, retrieved from FAISS)
            # cand_vec = embedding_generator.generate_for_candidate(cand_profile)
            # semantic_sim = float(np.dot(job_vector, cand_vec))
            semantic_sim = 0.85 # Mocked for speed
            
            # 3. Ranking
            ranking_result = ranking_engine.score(job_profile, cand_profile, semantic_sim)
            
            # 4. Hidden Talent
            hidden_talent = await hidden_talent_engine.generate(job_profile, cand_profile)
            if hidden_talent:
                ranking_result.overall_score += hidden_talent.hidden_talent_bonus
                
            # 5. Explainability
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

candidate_pipeline = CandidatePipeline()
