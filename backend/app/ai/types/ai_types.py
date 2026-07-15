from typing import Any, Dict, Optional
from pydantic import BaseModel
from datetime import datetime

class PromptRequest(BaseModel):
    system_instruction: Optional[str] = None
    prompt_text: str
    metadata: Dict[str, Any] = {}

class AIResult(BaseModel):
    raw_response: str
    structured_data: Optional[Dict[str, Any]] = None
    latency_seconds: float
    model_used: str
    is_success: bool
    error_message: Optional[str] = None

class ValidationResult(BaseModel):
    is_valid: bool
    data: Optional[Dict[str, Any]] = None
    errors: list[str] = []

class PromptMetadata(BaseModel):
    name: str
    version: str
    schema_version: str
    model: str
    temperature: float
    created_date: datetime
    purpose: str
