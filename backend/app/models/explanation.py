import uuid
from sqlalchemy import String, Text, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.app.database.base import Base
from backend.app.database.mixins import UUIDMixin, TimestampMixin
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from .candidate_match import CandidateMatch

class Explanation(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "explanations"

    match_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("candidate_matches.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    strengths: Mapped[list[Any] | None] = mapped_column(JSONB, nullable=True)
    weaknesses: Mapped[list[Any] | None] = mapped_column(JSONB, nullable=True)
    missing_skills: Mapped[list[Any] | None] = mapped_column(JSONB, nullable=True)
    transferable_skills: Mapped[list[Any] | None] = mapped_column(JSONB, nullable=True)
    learning_potential: Mapped[str | None] = mapped_column(String, nullable=True)
    confidence_reasoning: Mapped[str | None] = mapped_column(Text, nullable=True)
    interview_focus_areas: Mapped[list[Any] | None] = mapped_column(JSONB, nullable=True)

    # Relationships
    match: Mapped["CandidateMatch"] = relationship("CandidateMatch", back_populates="explanation")
