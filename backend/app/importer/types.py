from typing import Optional, Dict, Any
from pydantic import BaseModel

class ImportCandidate(BaseModel):
    id: Optional[str] = None
    name: str
    email: Optional[str] = None
    structured_profile: Dict[str, Any]

class ImportResume(BaseModel):
    id: Optional[str] = None
    organization_id: str
    file_url: str
    status: str
    raw_text: str

class BatchStatistics(BaseModel):
    batch_number: int
    processed: int = 0
    success: int = 0
    duplicates: int = 0
    errors: int = 0
    transformed: int = 0
    resumes_generated: int = 0
    batch_time_sec: float = 0.0

class ImportStatistics(BaseModel):
    total_processed: int = 0
    total_imported: int = 0
    skipped_duplicate: int = 0
    skipped_invalid: int = 0
    failed_db: int = 0
    failed_embedding: int = 0
    failed_faiss: int = 0
    total_transformed: int = 0
    total_resumes_generated: int = 0
    failed_transformation: int = 0
    duration_seconds: float = 0.0
    memory_usage_mb: float = 0.0

class ImportErrorModel(BaseModel):
    record_id: Optional[str] = None
    error_type: str
    message: str

class ImportResult(BaseModel):
    success: bool
    statistics: ImportStatistics
