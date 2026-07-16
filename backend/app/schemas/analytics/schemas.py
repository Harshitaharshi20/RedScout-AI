from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime

class ChartDataPoint(BaseModel):
    label: str
    value: int | float

class CandidateMetrics(BaseModel):
    total_candidates: int
    active_candidates: int
    inactive_candidates: int
    new_today: int
    new_this_week: int
    new_this_month: int
    growth_percentage: float
    resume_upload_count: int
    top_skills: List[ChartDataPoint]
    top_technologies: List[ChartDataPoint]
    experience_distribution: List[ChartDataPoint]
    education_distribution: List[ChartDataPoint]
    average_experience_years: float

class JobMetrics(BaseModel):
    total_jobs: int
    open_jobs: int
    closed_jobs: int
    draft_jobs: int
    jobs_created_today: int
    jobs_by_department: List[ChartDataPoint]
    jobs_by_status: List[ChartDataPoint]
    average_candidates_per_job: float

class RecruitmentMetrics(BaseModel):
    applications: int
    matches: int
    interviews: int
    offers: int
    hires: int
    hiring_funnel: List[ChartDataPoint]
    selection_rate: float
    offer_acceptance_rate: float
    average_match_score: float

class AIMetrics(BaseModel):
    total_embeddings: int
    indexed_candidates: int
    candidates_missing_embeddings: int
    faiss_vector_count: int
    average_match_score: float
    average_semantic_similarity: float
    average_explanation_score: float
    hidden_talent_matches: int
    explanation_requests: int
    embedding_failures: int
    faiss_failures: int
    average_search_latency_ms: float

class OverviewMetrics(BaseModel):
    candidates: CandidateMetrics
    jobs: JobMetrics
    recruitment: RecruitmentMetrics
    ai: AIMetrics
