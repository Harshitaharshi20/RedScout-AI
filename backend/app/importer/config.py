import uuid
from typing import Optional
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

class ImporterConfig(BaseSettings):
    organization_id: uuid.UUID = Field(..., description="Target Organization UUID")
    source_name: str = Field("redrob_dataset", description="Name of the dataset source")
    batch_size: int = Field(500, gt=0, description="Number of records per batch")
    generate_embeddings: bool = Field(True, description="Whether to generate AI embeddings")
    update_faiss: bool = Field(True, description="Whether to insert vectors into FAISS")
    skip_duplicates: bool = Field(True, description="Skip already imported candidates")
    dry_run: bool = Field(False, description="Parse and transform without writing to DB")
    resume_from_line: int = Field(0, ge=0, description="Line number to resume from")
    limit: Optional[int] = Field(None, ge=1, description="Max number of candidates to process")
    max_workers: int = Field(4, gt=0, description="Number of parallel workers")

    model_config = SettingsConfigDict(
        env_prefix="IMPORTER_",
        case_sensitive=False
    )
