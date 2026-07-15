import uuid
from datetime import datetime
from sqlalchemy import String, Integer, Text, Enum, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from backend.app.database.base import Base
from backend.app.database.mixins import UUIDMixin, TimestampMixin
from backend.app.models.enums import AIJobType, AIJobStatus

class AIProcessingJob(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "ai_processing_jobs"

    job_type: Mapped[AIJobType] = mapped_column(Enum(AIJobType), nullable=False, index=True)
    target_type: Mapped[str] = mapped_column(String, nullable=False)
    target_id: Mapped[uuid.UUID] = mapped_column(nullable=False, index=True)
    status: Mapped[AIJobStatus] = mapped_column(Enum(AIJobStatus), nullable=False, index=True)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    retry_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
