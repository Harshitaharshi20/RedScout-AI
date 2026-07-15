import uuid
from typing import Any, Optional
from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.database.session import get_db_session
from backend.app.schemas.candidate.schemas import CandidateResponse, CandidateListResponse, CandidateSummaryResponse
from backend.app.repositories.candidate import candidate_repo
from backend.app.api.deps import get_current_active_user
from backend.app.models.user import User

router = APIRouter()

def success_response(data: Any, message: str = "Success"):
    return {"success": True, "message": message, "data": data}

@router.get("", status_code=status.HTTP_200_OK)
async def list_candidates(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    """List candidates scoped to the authenticated organization."""
    items, total = await candidate_repo.list_candidates(
        db=db,
        org_id=current_user.organization_id,
        skip=skip,
        limit=limit,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order
    )
    
    data = {
        "items": [CandidateSummaryResponse.model_validate(i) for i in items],
        "total": total
    }
    return success_response(data=data, message="Candidates retrieved successfully")

@router.get("/{candidate_id}", status_code=status.HTTP_200_OK)
async def get_candidate(
    candidate_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    """Retrieve details for a specific candidate with tenant verification."""
    candidate = await candidate_repo.get(db, candidate_id)
    if not candidate or candidate.organization_id != current_user.organization_id or candidate.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Candidate not found")
        
    data = CandidateResponse.model_validate(candidate)
    return success_response(data=data, message="Candidate details retrieved successfully")
