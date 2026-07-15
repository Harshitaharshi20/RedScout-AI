import uuid
from sqlalchemy import String, Enum
from sqlalchemy.orm import Mapped, mapped_column
from backend.app.database.base import Base
from backend.app.database.mixins import UUIDMixin, TimestampMixin
from backend.app.models.enums import TargetType

class EmbeddingMetadata(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "embedding_metadata"

    target_type: Mapped[TargetType] = mapped_column(Enum(TargetType), nullable=False, index=True)
    target_id: Mapped[uuid.UUID] = mapped_column(nullable=False, index=True)
    faiss_index_id: Mapped[str] = mapped_column(String, nullable=False, index=True)
    model_version: Mapped[str] = mapped_column(String, nullable=False)
