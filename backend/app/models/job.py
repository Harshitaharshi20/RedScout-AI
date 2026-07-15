import uuid
from sqlalchemy import String, Text, Enum, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.app.database.base import Base
from backend.app.database.mixins import UUIDMixin, TimestampMixin, AuditMixin, SoftDeleteMixin
from backend.app.models.enums import JobStatus
from typing import List, TYPE_CHECKING, Any

if TYPE_CHECKING:
    from .organization import Organization
    from .user import User
    from .candidate_match import CandidateMatch
    from .embedding_metadata import EmbeddingMetadata

class Job(Base, UUIDMixin, TimestampMixin, AuditMixin, SoftDeleteMixin):
    __tablename__ = "jobs"

    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String, nullable=False)
    description_raw: Mapped[str] = mapped_column(Text, nullable=False)
    structured_requirements: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    status: Mapped[JobStatus] = mapped_column(Enum(JobStatus), nullable=False, index=True)

    # Note: created_by_id comes from AuditMixin but we want to map it to User
    # We must explicitly redefine it to add the ForeignKey safely, or map the relationship against the Mixin's column
    # Since it's safer, we redefine created_by_id here
    created_by_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Relationships
    organization: Mapped["Organization"] = relationship("Organization", back_populates="jobs")
    creator: Mapped["User"] = relationship("User", back_populates="jobs_created", foreign_keys=[created_by_id])
    matches: Mapped[List["CandidateMatch"]] = relationship("CandidateMatch", back_populates="job", cascade="all, delete-orphan")
    
    # Polymorphic relationship trick (or direct if handled loosely)
    # Using string backref for simplicity in the embedding metadata
