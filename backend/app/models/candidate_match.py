import uuid
from sqlalchemy import Float, String, Enum, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.app.database.base import Base
from backend.app.database.mixins import UUIDMixin, TimestampMixin
from backend.app.models.enums import CandidateMatchStatus
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from .job import Job
    from .candidate import Candidate
    from .explanation import Explanation

class CandidateMatch(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "candidate_matches"

    job_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False, index=True)
    candidate_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("candidates.id", ondelete="CASCADE"), nullable=False, index=True)
    
    semantic_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    skill_match_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    experience_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    project_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    education_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    confidence_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    overall_score: Mapped[float] = mapped_column(Float, nullable=False)
    
    reasoning_summary: Mapped[str | None] = mapped_column(String, nullable=True)
    ranking_version: Mapped[str | None] = mapped_column(String, nullable=True)
    hidden_talent_profile: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    status: Mapped[CandidateMatchStatus] = mapped_column(Enum(CandidateMatchStatus), default=CandidateMatchStatus.NEW, nullable=False, index=True)

    __table_args__ = (
        UniqueConstraint("job_id", "candidate_id", name="uq_match_job_candidate"),
    )

    # Relationships
    job: Mapped["Job"] = relationship("Job", back_populates="matches")
    candidate: Mapped["Candidate"] = relationship("Candidate", back_populates="matches")
    explanation: Mapped["Explanation"] = relationship("Explanation", back_populates="match", uselist=False, cascade="all, delete-orphan")
