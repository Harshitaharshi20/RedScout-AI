from backend.app.database.base import Base
from backend.app.models.enums import UserRole, JobStatus, ResumeStatus, AIJobType, AIJobStatus, TargetType, CandidateMatchStatus
from backend.app.models.organization import Organization
from backend.app.models.user import User
from backend.app.models.job import Job
from backend.app.models.resume import Resume
from backend.app.models.candidate import Candidate
from backend.app.models.ai_processing_job import AIProcessingJob
from backend.app.models.embedding_metadata import EmbeddingMetadata
from backend.app.models.candidate_match import CandidateMatch
from backend.app.models.explanation import Explanation

# Explicitly list exported models for easy imports and Alembic tracking
__all__ = [
    "Base",
    "UserRole",
    "JobStatus",
    "ResumeStatus",
    "AIJobType",
    "AIJobStatus",
    "TargetType",
    "CandidateMatchStatus",
    "Organization",
    "User",
    "Job",
    "Resume",
    "Candidate",
    "AIProcessingJob",
    "EmbeddingMetadata",
    "CandidateMatch",
    "Explanation",
]
