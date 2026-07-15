import uuid
from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, Dict, Any
from backend.app.models.enums import ResumeStatus, AIJobStatus

class ResumeResponse(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    file_url: str
    status: ResumeStatus
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class ResumeTimestamps(BaseModel):
    created_at: datetime
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

class ResumeStatusDetailResponse(BaseModel):
    id: uuid.UUID
    resume_status: ResumeStatus
    progress_percentage: float
    current_step: str
    ai_job_status: Optional[AIJobStatus] = None
    timestamps: ResumeTimestamps
    processing_metadata: Optional[Dict[str, Any]] = None
    model_config = ConfigDict(from_attributes=True)
