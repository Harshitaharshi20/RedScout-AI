import uuid
from typing import List, Any, Optional
from pydantic import BaseModel, ConfigDict
from datetime import datetime

class CandidateSummaryResponse(BaseModel):
    id: uuid.UUID
    name: str
    email: Optional[str] = None
    structured_profile: dict[str, Any]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class CandidateResponse(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    resume_id: uuid.UUID
    name: str
    email: Optional[str] = None
    structured_profile: dict[str, Any]
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class CandidateListResponse(BaseModel):
    items: List[CandidateSummaryResponse]
    total: int
