import uuid
from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import Any, List
from backend.app.database.session import get_db_session
from backend.app.intelligence.pipeline.candidate_pipeline import candidate_pipeline
from backend.app.intelligence.types.intelligence_types import CandidateMatchOutput, RankingResult, RankingBreakdown, HiddenTalentResult, ExplanationResult
from backend.app.api.deps import get_current_active_user
from backend.app.models.user import User
from backend.app.models.candidate_match import CandidateMatch
from backend.app.models.explanation import Explanation
from backend.app.models.enums import CandidateMatchStatus

router = APIRouter()

def success_response(data: Any, message: str = "Success"):
    return {"success": True, "message": message, "data": data}

@router.get("/match/{job_id}", status_code=status.HTTP_200_OK)
async def get_cached_matches(
    job_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session)
):
    """Retrieve pre-computed candidate match rankings from database if they exist."""
    query = select(CandidateMatch).filter(
        CandidateMatch.job_id == job_id
    ).options(
        selectinload(CandidateMatch.candidate),
        selectinload(CandidateMatch.explanation)
    ).order_by(CandidateMatch.overall_score.desc())
    
    res = await db.execute(query)
    matches = res.scalars().all()
    
    if not matches:
        raise HTTPException(status_code=404, detail="No matching results found for this job ID")

    output_list = []
    for m in matches:
        # Load Explanation relation from eagerly loaded relationship
        expl = m.explanation

        breakdown = RankingBreakdown(
            semantic_score=m.semantic_score or 0.0,
            skill_score=m.skill_match_score or 0.0,
            experience_score=m.experience_score or 0.0,
            education_score=m.education_score or 0.0,
            project_score=m.project_score or 0.0,
            certification_score=0.0,
            language_score=0.0,
            soft_skill_score=0.0
        )
        
        ranking = RankingResult(
            overall_score=m.overall_score,
            confidence=m.confidence_score or 0.0,
            breakdown=breakdown
        )

        hidden_talent = None
        if m.hidden_talent_profile:
            hidden_talent = HiddenTalentResult(
                adjacent_skills=m.hidden_talent_profile.get("adjacent_skills", []),
                transferable_skills=m.hidden_talent_profile.get("transferable_skills", []),
                growth_potential=m.hidden_talent_profile.get("growth_potential", ""),
                career_transition_score=m.hidden_talent_profile.get("career_transition_score", 0.0),
                learning_ability=m.hidden_talent_profile.get("learning_ability", ""),
                confidence=m.hidden_talent_profile.get("confidence", 0.0),
                reasoning=m.hidden_talent_profile.get("reasoning", ""),
                hidden_talent_bonus=m.hidden_talent_profile.get("hidden_talent_bonus", 0.0)
            )

        explanation = None
        if expl:
            explanation = ExplanationResult(
                strengths=expl.strengths or [],
                weaknesses=expl.weaknesses or [],
                missing_skills=expl.missing_skills or [],
                why_ranked_high=expl.summary or "",
                suggested_interview_questions=expl.interview_focus_areas or [],
                risk_areas=expl.weaknesses or [],
                improvement_suggestions=[]
            )

        output = CandidateMatchOutput(
            candidate_id=str(m.candidate_id),
            candidate_name=m.candidate.name if m.candidate else "Unknown Candidate",
            ranking=ranking,
            hidden_talent=hidden_talent,
            explanation=explanation
        )
        output_list.append(output)

    return success_response(data=[o.model_dump() for o in output_list], message="Cached candidates matching retrieved successfully")

@router.post("/match/{job_id}", status_code=status.HTTP_200_OK)
async def match_candidates(
    job_id: uuid.UUID,
    top_k: int = 10,
    current_user: User = Depends(get_current_active_user), 
    db: AsyncSession = Depends(get_db_session)
):
    """Run the Intelligence Engine to find, rank, and explain matches, persisting results in database."""
    matches = await candidate_pipeline.match_candidates(
        db=db, 
        job_id=job_id, 
        org_id=current_user.organization_id, 
        top_k=top_k
    )
    
    if not matches:
        return success_response(data=[], message="No candidates matched or job missing.")

    # Persist matches to Database
    for m in matches:
        cand_id = uuid.UUID(m.candidate_id)
        
        # Check if match record exists
        exist_query = select(CandidateMatch).filter(
            CandidateMatch.job_id == job_id,
            CandidateMatch.candidate_id == cand_id
        )
        exist_res = await db.execute(exist_query)
        db_match = exist_res.scalars().first()

        match_data = {
            "semantic_score": m.ranking.breakdown.semantic_score,
            "skill_match_score": m.ranking.breakdown.skill_score,
            "experience_score": m.ranking.breakdown.experience_score,
            "project_score": m.ranking.breakdown.project_score,
            "education_score": m.ranking.breakdown.education_score,
            "confidence_score": m.ranking.confidence,
            "overall_score": m.ranking.overall_score,
            "reasoning_summary": m.explanation.why_ranked_high if m.explanation else "",
            "hidden_talent_profile": m.hidden_talent.model_dump() if m.hidden_talent else None,
            "status": CandidateMatchStatus.NEW
        }

        if db_match:
            # Update fields
            for key, val in match_data.items():
                setattr(db_match, key, val)
        else:
            # Create new
            db_match = CandidateMatch(
                job_id=job_id,
                candidate_id=cand_id,
                **match_data
            )
            db.add(db_match)
        
        await db.flush() # ensure db_match.id is generated

        # Create or update Explanation record
        expl_query = select(Explanation).filter(Explanation.match_id == db_match.id)
        expl_res = await db.execute(expl_query)
        db_expl = expl_res.scalars().first()

        expl_data = {
            "summary": m.explanation.why_ranked_high if m.explanation else "",
            "strengths": m.explanation.strengths if m.explanation else [],
            "weaknesses": m.explanation.weaknesses if m.explanation else [],
            "missing_skills": m.explanation.missing_skills if m.explanation else [],
            "transferable_skills": m.hidden_talent.transferable_skills if m.hidden_talent else [],
            "learning_potential": m.hidden_talent.learning_ability if m.hidden_talent else None,
            "confidence_reasoning": m.explanation.why_ranked_high if m.explanation else "",
            "interview_focus_areas": m.explanation.suggested_interview_questions if m.explanation else []
        }

        if db_expl:
            for key, val in expl_data.items():
                setattr(db_expl, key, val)
        else:
            db_expl = Explanation(
                match_id=db_match.id,
                **expl_data
            )
            db.add(db_expl)

    await db.commit()

    return success_response(
        data=[m.model_dump() for m in matches], 
        message="Candidates successfully ranked, analyzed and cached"
    )
