import asyncio
import uuid
import logging
import sys

from backend.app.intelligence.pipeline.candidate_pipeline import candidate_pipeline
from backend.app.database.session import AsyncSessionLocal as SessionLocal
from backend.app.models.job import Job
from backend.app.models.candidate import Candidate
from backend.app.models.embedding_metadata import EmbeddingMetadata
from backend.app.models.organization import Organization
from backend.app.models.resume import Resume
from backend.app.models.enums import JobStatus, ResumeStatus

logging.basicConfig(level=logging.INFO)

async def test_pipeline():
    async with SessionLocal() as db:
        # Create mock org id
        org_id = uuid.uuid4()
        job_id = uuid.uuid4()
        resume_id = uuid.uuid4()
        cand_id = uuid.uuid4()

        org = Organization(
            id=org_id,
            name=f"Test Org {org_id}"
        )
        db.add(org)
        await db.commit()

        resume = Resume(
            id=resume_id,
            organization_id=org_id,
            file_url="./uploads/resume.pdf",
            status=ResumeStatus.PROCESSED
        )
        db.add(resume)
        await db.commit()

        job = Job(
            id=job_id,
            organization_id=org_id,
            title="Software Engineer",
            description_raw="Python backend engineer role with FastAPI and PostgreSQL",
            status=JobStatus.OPEN,
            structured_requirements={
                "required_skills": ["Python", "FastAPI"],
                "soft_skills": ["Communication"]
            }
        )
        cand = Candidate(
            id=cand_id,
            organization_id=org_id,
            resume_id=resume_id,
            name="Alice",
            structured_profile={
                "technical_skills": ["Python", "Django", "FastAPI"],
                "experience": [{"title": "Backend Engineer", "years": 3}],
                "education": [{"degree": "BS CS"}],
                "soft_skills": ["Communication", "Leadership"]
            }
        )

        db.add(job)
        db.add(cand)
        await db.commit()

        # Run pipeline
        results = await candidate_pipeline.match_candidates(db, job_id, org_id)
        
        for res in results:
            print(f"Overall Score: {res.ranking.overall_score}")
            print(f"Hidden Talent Bonus: {res.hidden_talent.hidden_talent_bonus if res.hidden_talent else 0}")
            print(f"Breakdown: {res.ranking.breakdown}")
            print(f"Explanation: {res.explanation.why_ranked_high if res.explanation else None}")
            
            # Assertions for STEP 6
            assert res.ranking.breakdown.hidden_talent_bonus == (res.hidden_talent.hidden_talent_bonus if res.hidden_talent else 0.0)
            if res.hidden_talent and res.hidden_talent.hidden_talent_bonus > 0:
                assert res.ranking.breakdown.hidden_talent_reason is not None
                assert res.ranking.breakdown.hidden_talent_skills is not None
                assert "hidden_talent_bonus" in res.explanation.why_ranked_high or "bonus" in res.explanation.why_ranked_high.lower() or "transferable" in res.explanation.why_ranked_high.lower()
            
            # Verify overall score consistency
            expected_score = (
                res.ranking.breakdown.semantic_score * 0.40 +
                res.ranking.breakdown.skill_score * 0.30 +
                res.ranking.breakdown.experience_score * 0.15 +
                res.ranking.breakdown.education_score * 0.05 +
                res.ranking.breakdown.project_score * 0.05 +
                res.ranking.breakdown.certification_score * 0.02 +
                res.ranking.breakdown.language_score * 0.01 +
                res.ranking.breakdown.soft_skill_score * 0.02 +
                (res.ranking.breakdown.hidden_talent_bonus or 0.0)
            )
            assert abs(res.ranking.overall_score - expected_score) < 0.001, f"Expected {expected_score}, got {res.ranking.overall_score}"
            
        print("All assertions passed!")

if __name__ == "__main__":
    from unittest.mock import AsyncMock, patch
    import numpy as np
    from backend.app.ai.types.ai_types import AIResult

    async def mock_generate_async(prompt_name, request):
        import json
        if "Job" in prompt_name:
            mock_text = json.dumps({
                "job_summary": "Senior python backend developer role.",
                "required_skills": ["Python", "FastAPI", "PostgreSQL"],
                "preferred_skills": ["Docker", "Kubernetes"],
                "experience_level": "Senior",
                "education": "Bachelor's Degree",
                "responsibilities": ["Build backend services", "Optimize queries"],
                "nice_to_have": ["AWS"],
                "soft_skills": ["Communication"],
                "keywords": ["FastAPI", "Python"],
                "technologies": ["Python", "FastAPI"],
                "seniority": "Senior",
                "confidence_score": 0.95
            })
        elif "Resume" in prompt_name:
            mock_text = json.dumps({
                "candidate_summary": "Experienced Python backend engineer.",
                "technical_skills": ["Python", "FastAPI", "Docker", "PostgreSQL", "Machine Learning"],
                "soft_skills": ["Teamwork"],
                "education": [
                    {
                        "degree": "B.S. in Computer Science",
                        "institution": "State University",
                        "year": "2020"
                    }
                ],
                "experience": [
                    {
                        "title": "Backend Developer",
                        "company": "Tech Corp",
                        "duration": "3 years",
                        "description": "Developed Python APIs using FastAPI."
                    }
                ],
                "projects": ["API Gateway"],
                "certifications": ["AWS Certified Solutions Architect"],
                "achievements": ["Reduced latency by 40%"],
                "technologies": ["FastAPI", "PostgreSQL"],
                "languages": ["English"],
                "leadership": ["Led a team of 3 developers"],
                "open_source": ["Contributed to FastAPI"],
                "confidence_score": 0.98
            })
        elif "HiddenTalent" in prompt_name:
            mock_text = json.dumps({
                "adjacent_skills": ["Go", "Rust"],
                "transferable_skills": ["Problem Solving"],
                "growth_potential": "Excellent growth potential in cloud services",
                "career_transition_score": 0.85,
                "learning_ability": "Very fast learner",
                "confidence": 0.9,
                "reasoning": "Strong foundational knowledge of backend systems",
                "hidden_talent_bonus": 0.1
            })
        else: # Explainability
            mock_text = json.dumps({
                "strengths": ["Strong FastAPI experience", "Docker experience"],
                "weaknesses": ["No Kubernetes experience"],
                "missing_skills": ["Kubernetes"],
                "why_ranked_high": "Excellent match for backend stack with transferable skills bonus.",
                "suggested_interview_questions": ["Explain how async work in FastAPI"],
                "risk_areas": ["Needs transition to kubernetes"],
                "improvement_suggestions": ["Learn Kubernetes"]
            })
        return AIResult(
            raw_response=mock_text,
            latency_seconds=0.01,
            model_used="mock-gemini-model",
            is_success=True
        )

    with patch("backend.app.ai.client.gemini_client.GeminiClient.generate_async", new_callable=AsyncMock) as mock_gemini, \
         patch("backend.app.intelligence.embeddings.embedding_generator.EmbeddingGenerator.generate") as mock_emb:
        
        mock_gemini.side_effect = mock_generate_async
        mock_emb.return_value = np.zeros(384, dtype=np.float32)
        
        asyncio.run(test_pipeline())
