import uuid
from sqlalchemy import String, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.app.database.base import Base
from backend.app.database.mixins import UUIDMixin, TimestampMixin, SoftDeleteMixin
from typing import List, TYPE_CHECKING, Any

if TYPE_CHECKING:
    from .organization import Organization
    from .resume import Resume
    from .candidate_match import CandidateMatch

class Candidate(Base, UUIDMixin, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "candidates"

    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    resume_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("resumes.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str | None] = mapped_column(String, nullable=True, index=True)
    structured_profile: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)

    # Relationships
    organization: Mapped["Organization"] = relationship("Organization", back_populates="candidates")
    resume: Mapped["Resume"] = relationship("Resume", back_populates="candidate")
    matches: Mapped[List["CandidateMatch"]] = relationship("CandidateMatch", back_populates="candidate", cascade="all, delete-orphan")
