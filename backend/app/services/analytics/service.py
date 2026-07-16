import uuid
from typing import Dict, Any, List, Optional
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.repositories.analytics.repository import analytics_repository
from backend.app.schemas.analytics.schemas import (
    CandidateMetrics, JobMetrics, RecruitmentMetrics, AIMetrics, OverviewMetrics, ChartDataPoint
)
from backend.app.models.candidate import Candidate
from backend.app.models.job import Job
from backend.app.models.resume import Resume
from backend.app.models.candidate_match import CandidateMatch

class AnalyticsService:
    async def get_overview(self, db: AsyncSession, org_id: uuid.UUID, start_date: Optional[datetime] = None, end_date: Optional[datetime] = None) -> OverviewMetrics:
        cands = await analytics_repository.get_candidate_metrics(db, org_id, start_date, end_date)
        jobs = await analytics_repository.get_job_metrics(db, org_id, start_date, end_date)
        recruitment = await analytics_repository.get_recruitment_metrics(db, org_id, start_date, end_date)
        ai = await analytics_repository.get_ai_metrics(db, org_id, start_date, end_date)
        
        return OverviewMetrics(
            candidates=CandidateMetrics(**cands),
            jobs=JobMetrics(**jobs),
            recruitment=RecruitmentMetrics(**recruitment),
            ai=AIMetrics(**ai)
        )

    async def get_candidate_metrics(self, db: AsyncSession, org_id: uuid.UUID, start_date: Optional[datetime] = None, end_date: Optional[datetime] = None) -> CandidateMetrics:
        data = await analytics_repository.get_candidate_metrics(db, org_id, start_date, end_date)
        return CandidateMetrics(**data)

    async def get_job_metrics(self, db: AsyncSession, org_id: uuid.UUID, start_date: Optional[datetime] = None, end_date: Optional[datetime] = None) -> JobMetrics:
        data = await analytics_repository.get_job_metrics(db, org_id, start_date, end_date)
        return JobMetrics(**data)

    async def get_recruitment_metrics(self, db: AsyncSession, org_id: uuid.UUID, start_date: Optional[datetime] = None, end_date: Optional[datetime] = None) -> RecruitmentMetrics:
        data = await analytics_repository.get_recruitment_metrics(db, org_id, start_date, end_date)
        return RecruitmentMetrics(**data)

    async def get_ai_metrics(self, db: AsyncSession, org_id: uuid.UUID, start_date: Optional[datetime] = None, end_date: Optional[datetime] = None) -> AIMetrics:
        data = await analytics_repository.get_ai_metrics(db, org_id, start_date, end_date)
        return AIMetrics(**data)

    async def get_growth_chart(self, db: AsyncSession, org_id: uuid.UUID, period: str = "daily", start_date: Optional[datetime] = None, end_date: Optional[datetime] = None) -> Dict[str, List[ChartDataPoint]]:
        cand_data = await analytics_repository.get_chart_data(db, org_id, Candidate, Candidate.created_at, period, start_date, end_date)
        job_data = await analytics_repository.get_chart_data(db, org_id, Job, Job.created_at, period, start_date, end_date)
        resume_data = await analytics_repository.get_chart_data(db, org_id, Resume, Resume.created_at, period, start_date, end_date)
        
        return {
            "candidates": [ChartDataPoint(**d) for d in cand_data],
            "jobs": [ChartDataPoint(**d) for d in job_data],
            "resumes": [ChartDataPoint(**d) for d in resume_data]
        }

    async def get_skills_chart(self, db: AsyncSession, org_id: uuid.UUID, start_date: Optional[datetime] = None, end_date: Optional[datetime] = None) -> Dict[str, List[ChartDataPoint]]:
        data = await analytics_repository.get_candidate_metrics(db, org_id, start_date, end_date)
        return {
            "skills": [ChartDataPoint(**d) for d in data.get("top_skills", [])],
            "technologies": [ChartDataPoint(**d) for d in data.get("top_technologies", [])]
        }

    async def get_experience_chart(self, db: AsyncSession, org_id: uuid.UUID, start_date: Optional[datetime] = None, end_date: Optional[datetime] = None) -> Dict[str, List[ChartDataPoint]]:
        data = await analytics_repository.get_candidate_metrics(db, org_id, start_date, end_date)
        return {
            "experience": [ChartDataPoint(**d) for d in data.get("experience_distribution", [])]
        }

    async def get_funnel_chart(self, db: AsyncSession, org_id: uuid.UUID, start_date: Optional[datetime] = None, end_date: Optional[datetime] = None) -> Dict[str, List[ChartDataPoint]]:
        data = await analytics_repository.get_recruitment_metrics(db, org_id, start_date, end_date)
        return {
            "funnel": [ChartDataPoint(**d) for d in data.get("hiring_funnel", [])]
        }

    async def get_matches_chart(self, db: AsyncSession, org_id: uuid.UUID, period: str = "daily", start_date: Optional[datetime] = None, end_date: Optional[datetime] = None) -> Dict[str, List[ChartDataPoint]]:
        match_data = await analytics_repository.get_chart_data(db, org_id, CandidateMatch, CandidateMatch.created_at, period, start_date, end_date)
        return {
            "matches": [ChartDataPoint(**d) for d in match_data]
        }

analytics_service = AnalyticsService()
