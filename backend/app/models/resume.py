import uuid
from sqlalchemy import String, Text, Enum, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.app.database.base import Base
from backend.app.database.mixins import UUIDMixin, TimestampMixin
from backend.app.models.enums import ResumeStatus
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .organization import Organization
    from .candidate import Candidate

class Resume(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "resumes"

    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    file_url: Mapped[str] = mapped_column(String, nullable=False)
    raw_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[ResumeStatus] = mapped_column(Enum(ResumeStatus), nullable=False, index=True)

    # Relationships
    organization: Mapped["Organization"] = relationship("Organization", back_populates="resumes")
    candidate: Mapped["Candidate"] = relationship("Candidate", back_populates="resume", uselist=False, cascade="all, delete-orphan")
