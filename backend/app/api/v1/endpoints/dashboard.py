import uuid
from typing import Any
from fastapi import APIRouter, Depends, status
from sqlalchemy import select, func, text, case
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.database.session import get_db_session
from backend.app.schemas.dashboard.schemas import DashboardSummaryResponse, SystemStatusResponse, RecentActivityItem
from backend.app.api.deps import get_current_active_user
from backend.app.models.user import User
from backend.app.models.job import Job
from backend.app.models.candidate import Candidate
from backend.app.models.resume import Resume
from backend.app.models.candidate_match import CandidateMatch
from backend.app.models.enums import JobStatus, ResumeStatus
from backend.app.core.settings import settings

router = APIRouter()

def success_response(data: Any, message: str = "Success"):
    return {"success": True, "message": message, "data": data}

@router.get("/summary", response_model=dict, status_code=status.HTTP_200_OK)
async def get_dashboard_summary(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    """Retrieve tenant-isolated metrics and statuses aggregated for the Recruiter Dashboard."""
    org_id = current_user.organization_id

    # 1. Query Active & Draft Jobs Count (scopely tenant isolated & not soft-deleted)
    active_jobs_query = select(func.count()).select_from(Job).filter(
        Job.organization_id == org_id,
        Job.status == JobStatus.OPEN,
        Job.deleted_at == None
    )
    active_jobs_result = await db.execute(active_jobs_query)
    active_jobs_count = active_jobs_result.scalar_one_or_none() or 0

    draft_jobs_query = select(func.count()).select_from(Job).filter(
        Job.organization_id == org_id,
        Job.status == JobStatus.DRAFT,
        Job.deleted_at == None
    )
    draft_jobs_result = await db.execute(draft_jobs_query)
    draft_jobs_count = draft_jobs_result.scalar_one_or_none() or 0

    # 2. Total Candidates Count
    candidates_query = select(func.count()).select_from(Candidate).filter(
        Candidate.organization_id == org_id,
        Candidate.deleted_at == None
    )
    candidates_result = await db.execute(candidates_query)
    candidates_count = candidates_result.scalar_one_or_none() or 0

    # 3. Processing Resumes Count (status UPLOADED or PARSING)
    resumes_query = select(func.count()).select_from(Resume).filter(
        Resume.organization_id == org_id,
        Resume.status.in_([ResumeStatus.UPLOADED, ResumeStatus.PARSING])
    )
    resumes_result = await db.execute(resumes_query)
    processing_resumes_count = resumes_result.scalar_one_or_none() or 0

    # 4. Completed Matches, Hidden Talent Found, and Average Match Score
    # We query matches linked to the organization's jobs
    matches_query = select(
        func.count(CandidateMatch.id),
        func.coalesce(func.avg(CandidateMatch.overall_score), 0.0),
        func.sum(case((CandidateMatch.hidden_talent_profile != None, 1), else_=0))
    ).select_from(CandidateMatch).join(Job).filter(

        Job.organization_id == org_id,
        Job.deleted_at == None
    )
    matches_result = await db.execute(matches_query)
    matches_row = matches_result.first()
    
    completed_matches_count = 0
    avg_match_score = 0.0
    hidden_talent_found_count = 0
    
    if matches_row:
        completed_matches_count = matches_row[0] or 0
        avg_match_score = float(matches_row[1]) if matches_row[1] else 0.0
        hidden_talent_found_count = matches_row[2] or 0

    # 5. Check System Health status
    db_healthy = False
    try:
        await db.execute(text("SELECT 1"))
        db_healthy = True
    except Exception:
        pass

    gemini_connected = bool(settings.GOOGLE_API_KEY)
    faiss_ready = True

    system_status = SystemStatusResponse(
        postgres_connected=db_healthy,
        faiss_ready=faiss_ready,
        gemini_connected=gemini_connected
    )

    # 6. Retrieve Recent Activity (latest candidates / resumes processed)
    recent_candidates_query = select(Candidate).filter(
        Candidate.organization_id == org_id,
        Candidate.deleted_at == None
    ).order_by(Candidate.created_at.desc()).limit(5)
    recent_candidates_result = await db.execute(recent_candidates_query)
    recent_candidates = recent_candidates_result.scalars().all()

    recent_activity = []
    for cand in recent_candidates:
        recent_activity.append(
            RecentActivityItem(
                activity_type="CANDIDATE_PARSED",
                description=f"Successfully extracted profile for candidate {cand.name}",
                timestamp=cand.created_at.isoformat()
            )
        )

    # Sort recent activity list
    recent_activity.sort(key=lambda x: x.timestamp, reverse=True)

    summary_data = DashboardSummaryResponse(
        active_jobs_count=active_jobs_count,
        draft_jobs_count=draft_jobs_count,
        total_candidates_count=candidates_count,
        processing_resumes_count=processing_resumes_count,
        completed_matches_count=completed_matches_count,
        hidden_talent_found_count=hidden_talent_found_count,
        avg_match_score=round(avg_match_score, 1),
        db_healthy=db_healthy,
        system_status=system_status,
        recent_activity=recent_activity[:5]
    )

    return success_response(data=summary_data.model_dump(), message="Dashboard summary metrics compiled successfully")
