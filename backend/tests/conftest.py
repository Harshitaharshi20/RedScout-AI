import pytest
import pytest_asyncio
from unittest.mock import AsyncMock, patch
import numpy as np
from backend.app.database.session import engine
from backend.app.ai.types.ai_types import AIResult

@pytest_asyncio.fixture(autouse=True)
async def cleanup_connections():
    """Dispose of the connection pool after each test to prevent closed loop connection reuse."""
    yield
    await engine.dispose()

@pytest.fixture(autouse=True)
def mock_gemini_client():
    with patch("backend.app.ai.client.gemini_client.GeminiClient.generate_async", new_callable=AsyncMock) as mock_gen:
        async def side_effect(prompt_name, request):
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
                    "why_ranked_high": "Excellent match for backend stack",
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
        mock_gen.side_effect = side_effect
        yield mock_gen

@pytest.fixture(autouse=True)
def mock_embedding_generator():
    with patch("backend.app.intelligence.embeddings.embedding_generator.EmbeddingGenerator.generate") as mock_emb:
        mock_emb.return_value = np.zeros(384, dtype=np.float32)
        yield mock_emb

@pytest.fixture(autouse=True)
def mock_document_normalizer():
    with patch("backend.app.documents.normalizer.DocumentNormalizer.normalize") as mock_norm:
        mock_norm.return_value = "Mock parsed resume text content for candidate Alice/Bob."
        yield mock_norm

