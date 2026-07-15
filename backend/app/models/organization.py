from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.app.database.base import Base
from backend.app.database.mixins import UUIDMixin, TimestampMixin, SoftDeleteMixin
from typing import List, TYPE_CHECKING

if TYPE_CHECKING:
    from .user import User
    from .job import Job
    from .resume import Resume
    from .candidate import Candidate

class Organization(Base, UUIDMixin, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "organizations"

    name: Mapped[str] = mapped_column(String, nullable=False, index=True)
    domain: Mapped[str | None] = mapped_column(String, nullable=True)

    # Relationships
    users: Mapped[List["User"]] = relationship("User", back_populates="organization", cascade="all, delete-orphan")
    jobs: Mapped[List["Job"]] = relationship("Job", back_populates="organization", cascade="all, delete-orphan")
    resumes: Mapped[List["Resume"]] = relationship("Resume", back_populates="organization", cascade="all, delete-orphan")
    candidates: Mapped[List["Candidate"]] = relationship("Candidate", back_populates="organization", cascade="all, delete-orphan")
