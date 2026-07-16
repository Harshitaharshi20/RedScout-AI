from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db_session
from backend.app.api.deps import get_current_active_user
from backend.app.models.user import User
from backend.app.ai.interview.schemas import InterviewRequest, InterviewResponse
from backend.app.ai.interview.interview_service import interview_service

router = APIRouter()


@router.post(
    "",
    response_model=dict,
    status_code=status.HTTP_200_OK,
    summary="Generate AI Interview Simulator Guide",
    description=(
        "Generates recruiter-ready interview guidelines, questions, and "
        "flow mappings for a specific candidate-job pair."
    ),
)
async def generate_interview_guide(
    request: InterviewRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session),
):
    try:
        guide = await interview_service.generate_interview_guide(
            db=db,
            job_id=request.job_id,
            candidate_id=request.candidate_id,
            org_id=current_user.organization_id,
        )
        # Convert response model into dictionary
        return {
            "success": True,
            "message": "AI Interview Guide generated successfully",
            "data": guide.model_dump(),
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate AI interview guide: {str(e)}",
        )
