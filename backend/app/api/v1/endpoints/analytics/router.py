from fastapi import APIRouter, Depends, Query, status
from typing import Optional, Dict, Any, List
from datetime import datetime
import uuid
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db_session
from backend.app.api.deps import get_current_active_user
from backend.app.models.user import User
from backend.app.schemas.analytics.schemas import (
    OverviewMetrics, CandidateMetrics, JobMetrics, 
    RecruitmentMetrics, AIMetrics, ChartDataPoint
)
from backend.app.services.analytics.service import analytics_service

router = APIRouter()

def success_response(data: Any, message: str = "Success"):
    return {"success": True, "message": message, "data": data}

@router.get("/overview", response_model=dict, status_code=status.HTTP_200_OK)
async def get_overview(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    data = await analytics_service.get_overview(db, current_user.organization_id, start_date, end_date)
    return success_response(data.model_dump(), "Overview metrics retrieved")

@router.get("/candidates", response_model=dict, status_code=status.HTTP_200_OK)
async def get_candidates(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    data = await analytics_service.get_candidate_metrics(db, current_user.organization_id, start_date, end_date)
    return success_response(data.model_dump(), "Candidate metrics retrieved")

@router.get("/jobs", response_model=dict, status_code=status.HTTP_200_OK)
async def get_jobs(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    data = await analytics_service.get_job_metrics(db, current_user.organization_id, start_date, end_date)
    return success_response(data.model_dump(), "Job metrics retrieved")

@router.get("/recruitment", response_model=dict, status_code=status.HTTP_200_OK)
async def get_recruitment(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    data = await analytics_service.get_recruitment_metrics(db, current_user.organization_id, start_date, end_date)
    return success_response(data.model_dump(), "Recruitment metrics retrieved")

@router.get("/ai", response_model=dict, status_code=status.HTTP_200_OK)
async def get_ai(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    data = await analytics_service.get_ai_metrics(db, current_user.organization_id, start_date, end_date)
    return success_response(data.model_dump(), "AI metrics retrieved")

@router.get("/charts/growth", response_model=dict, status_code=status.HTTP_200_OK)
async def get_growth_chart(
    period: str = Query("daily", pattern="^(daily|weekly|monthly|yearly)$"),
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    data = await analytics_service.get_growth_chart(db, current_user.organization_id, period, start_date, end_date)
    return success_response({k: [p.model_dump() for p in v] for k, v in data.items()}, "Growth chart data retrieved")

@router.get("/charts/skills", response_model=dict, status_code=status.HTTP_200_OK)
async def get_skills_chart(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    data = await analytics_service.get_skills_chart(db, current_user.organization_id, start_date, end_date)
    return success_response({k: [p.model_dump() for p in v] for k, v in data.items()}, "Skills chart data retrieved")

@router.get("/charts/experience", response_model=dict, status_code=status.HTTP_200_OK)
async def get_experience_chart(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    data = await analytics_service.get_experience_chart(db, current_user.organization_id, start_date, end_date)
    return success_response({k: [p.model_dump() for p in v] for k, v in data.items()}, "Experience chart data retrieved")

@router.get("/charts/funnel", response_model=dict, status_code=status.HTTP_200_OK)
async def get_funnel_chart(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    data = await analytics_service.get_funnel_chart(db, current_user.organization_id, start_date, end_date)
    return success_response({k: [p.model_dump() for p in v] for k, v in data.items()}, "Funnel chart data retrieved")

@router.get("/charts/matches", response_model=dict, status_code=status.HTTP_200_OK)
async def get_matches_chart(
    period: str = Query("daily", pattern="^(daily|weekly|monthly|yearly)$"),
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    data = await analytics_service.get_matches_chart(db, current_user.organization_id, period, start_date, end_date)
    return success_response({k: [p.model_dump() for p in v] for k, v in data.items()}, "Matches chart data retrieved")
