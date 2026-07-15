import uuid
from typing import List, Optional, Any
from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from backend.app.models.enums import JobStatus

class JobCreateRequest(BaseModel):
    title: str = Field(..., min_length=2)
    department: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = None
    experience_level: Optional[str] = None
    salary_range: Optional[str] = None
    description_raw: str = Field(..., min_length=10)

class JobUpdateRequest(BaseModel):
    title: Optional[str] = Field(None, min_length=2)
    status: Optional[JobStatus] = None

class JobSummaryResponse(BaseModel):
    id: uuid.UUID
    title: str
    status: JobStatus
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class JobListResponse(BaseModel):
    items: List[JobSummaryResponse]
    total: int

class JobResponse(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    created_by_id: uuid.UUID
    title: str
    description_raw: str
    structured_requirements: Optional[dict[str, Any]] = None
    status: JobStatus
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)
