from pydantic import BaseModel
from typing import List, Dict, Any

class SystemStatusResponse(BaseModel):
    postgres_connected: bool
    faiss_ready: bool
    gemini_connected: bool

class RecentActivityItem(BaseModel):
    activity_type: str
    description: str
    timestamp: str

class DashboardSummaryResponse(BaseModel):
    active_jobs_count: int
    draft_jobs_count: int
    total_candidates_count: int
    processing_resumes_count: int
    completed_matches_count: int
    hidden_talent_found_count: int
    avg_match_score: float
    db_healthy: bool
    system_status: SystemStatusResponse
    recent_activity: List[RecentActivityItem]
