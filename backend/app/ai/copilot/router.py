"""
AI Recruiter Copilot — API Router

POST /api/v1/ai/copilot

Accepts { job_id, candidate_id } and returns a complete AI hiring report.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db_session
from backend.app.api.deps import get_current_active_user
from backend.app.models.user import User
from backend.app.ai.copilot.schemas import CopilotRequest, CopilotResponse
from backend.app.ai.copilot.copilot_service import copilot_service

router = APIRouter()


@router.post(
    "",
    response_model=dict,
    status_code=status.HTTP_200_OK,
    summary="Generate AI Hiring Report",
    description=(
        "Generates a comprehensive AI-powered hiring report for a specific "
        "candidate-job pair. Consumes all existing pipeline outputs (ranking, "
        "hidden talent, explainability) and produces an actionable recruiter report."
    ),
)
async def generate_copilot_report(
    request: CopilotRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session),
):
    try:
        report = await copilot_service.generate_report(
            db=db,
            job_id=request.job_id,
            candidate_id=request.candidate_id,
            org_id=current_user.organization_id,
        )
        return {
            "success": True,
            "message": "AI Hiring Report generated successfully",
            "data": report.model_dump(),
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate AI report: {str(e)}",
        )
