import uuid
import json
import logging
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.ai.client.gemini_client import GeminiClient
from backend.app.ai.types.ai_types import PromptRequest, AIResult
from backend.app.ai.interview.interview_prompt import (
    INTERVIEW_SYSTEM_INSTRUCTION,
    build_interview_prompt,
)
from backend.app.ai.interview.schemas import (
    InterviewResponse,
    RadarScoresBlock,
    HiringRecommendationBlock,
    RecruiterTipsBlock,
    InterviewQuestionsBlock,
    InterviewFlowBlock,
    InterviewQuestion,
)
from backend.app.models.job import Job
from backend.app.models.candidate import Candidate
from backend.app.models.candidate_match import CandidateMatch
from backend.app.models.explanation import Explanation

logger = logging.getLogger(__name__)


class InterviewService:
    def __init__(self):
        self.client = GeminiClient(temperature=0.2)

    async def generate_interview_guide(
        self,
        db: AsyncSession,
        job_id: uuid.UUID,
        candidate_id: uuid.UUID,
        org_id: uuid.UUID,
    ) -> InterviewResponse:
        # Load entities
        job = await self._load_job(db, job_id, org_id)
        if not job:
            raise ValueError(f"Job {job_id} not found in organization")

        candidate = await self._load_candidate(db, candidate_id, org_id)
        if not candidate:
            raise ValueError(f"Candidate {candidate_id} not found in organization")

        match = await self._load_match(db, job_id, candidate_id)
        explanation = await self._load_explanation(db, match.id) if match else None

        # Build evidence
        job_requirements = job.structured_requirements or {}
        candidate_profile = candidate.structured_profile or {}
        resume_summary = candidate_profile.get(
            "candidate_summary",
            candidate_profile.get("summary", "No summary available"),
        )

        semantic_score = float(match.semantic_score or 0.0) if match else 0.0
        skill_score = float(match.skill_match_score or 0.0) if match else 0.0
        experience_score = float(match.experience_score or 0.0) if match else 0.0
        overall_score = float(match.overall_score or 0.0) if match else 0.0

        hidden_talent_profile = match.hidden_talent_profile if match else None
        hidden_talent_bonus = float(
            hidden_talent_profile.get("hidden_talent_bonus", 0.0)
            if hidden_talent_profile
            else 0.0
        )
        hidden_talent_reason = (
            hidden_talent_profile.get("reasoning", "")
            if hidden_talent_profile
            else ""
        )
        hidden_talent_skills = (
            hidden_talent_profile.get("transferable_skills", [])
            + hidden_talent_profile.get("adjacent_skills", [])
            if hidden_talent_profile
            else []
        )

        expl_strengths = explanation.strengths if explanation else []
        expl_weaknesses = explanation.weaknesses if explanation else []
        expl_missing = explanation.missing_skills if explanation else []
        expl_why = explanation.summary if explanation else ""

        # Build prompt
        prompt_text = build_interview_prompt(
            job_title=job.title,
            job_description=job.description_raw,
            job_requirements=job_requirements,
            candidate_name=candidate.name,
            candidate_profile=candidate_profile,
            resume_summary=str(resume_summary),
            overall_score=overall_score,
            skill_score=skill_score,
            experience_score=experience_score,
            hidden_talent_bonus=hidden_talent_bonus,
            hidden_talent_reason=hidden_talent_reason,
            hidden_talent_skills=hidden_talent_skills,
            explanation_strengths=expl_strengths,
            explanation_weaknesses=expl_weaknesses,
            explanation_missing_skills=expl_missing,
            explanation_why_ranked=expl_why,
        )

        request = PromptRequest(
            system_instruction=INTERVIEW_SYSTEM_INSTRUCTION,
            prompt_text=prompt_text,
        )

        # Call Gemini
        ai_result: AIResult = await self.client.generate_async(
            "InterviewGuide", request
        )

        return self._parse_response(ai_result, overall_score)

    # ── Database Helpers ──────────────────────────────────────────────────

    async def _load_job(
        self, db: AsyncSession, job_id: uuid.UUID, org_id: uuid.UUID
    ) -> Optional[Job]:
        query = select(Job).filter(
            Job.id == job_id,
            Job.organization_id == org_id,
            Job.deleted_at == None,
        )
        result = await db.execute(query)
        return result.scalars().first()

    async def _load_candidate(
        self, db: AsyncSession, candidate_id: uuid.UUID, org_id: uuid.UUID
    ) -> Optional[Candidate]:
        query = select(Candidate).filter(
            Candidate.id == candidate_id,
            Candidate.organization_id == org_id,
            Candidate.deleted_at == None,
        )
        result = await db.execute(query)
        return result.scalars().first()

    async def _load_match(
        self, db: AsyncSession, job_id: uuid.UUID, candidate_id: uuid.UUID
    ) -> Optional[CandidateMatch]:
        query = select(CandidateMatch).filter(
            CandidateMatch.job_id == job_id,
            CandidateMatch.candidate_id == candidate_id,
        )
        result = await db.execute(query)
        return result.scalars().first()

    async def _load_explanation(
        self, db: AsyncSession, match_id: uuid.UUID
    ) -> Optional[Explanation]:
        query = select(Explanation).filter(Explanation.match_id == match_id)
        result = await db.execute(query)
        return result.scalars().first()

    # ── Parser & Fallbacks ───────────────────────────────────────────────

    def _parse_response(
        self, ai_result: AIResult, overall_score: float
    ) -> InterviewResponse:
        raw = ai_result.raw_response.strip()

        if raw.startswith("```"):
            lines = raw.split("\n")
            raw = "\n".join(lines[1:-1]) if len(lines) > 2 else raw

        try:
            data = json.loads(raw)
            return InterviewResponse(**data)
        except Exception as e:
            logger.warning(f"Interview LLM invalid JSON, using fallback: {e}")
            return self._fallback_response(overall_score)

    def _fallback_response(self, overall_score: float) -> InterviewResponse:
        decision = "Yellow"
        if overall_score >= 80:
            decision = "Green"
        elif overall_score < 40:
            decision = "Red"

        default_question = InterviewQuestion(
            question="Can you describe your technical experience with core API services?",
            why_ask="Verify match score alignment.",
            expected_answer="Detailing FastAPI, Python, and SQL services.",
            red_flags=["Vague answers", "Lack of coding knowledge"],
            rubric={
                "1": "Unsatisfactory",
                "2": "Basic",
                "3": "Solid",
                "4": "Strong",
                "5": "Expert"
            }
        )

        return InterviewResponse(
            executive_summary="Candidate interview plan generated based on default pipeline metrics.",
            strengths=["Solid match score of " + str(overall_score)],
            risks=["Requires manual verification of domain knowledge"],
            radar_scores=RadarScoresBlock(
                communication=3.5,
                technical=max(1.0, min(5.0, (overall_score / 20.0))),
                leadership=3.0,
                ownership=3.5,
                learning=4.0,
                culture=3.5
            ),
            difficulty_level="Medium",
            recommended_duration_minutes=45,
            expected_salary_confidence="Medium",
            hiring_recommendation=HiringRecommendationBlock(
                decision=decision,
                confidence=int(overall_score),
                reason=f"Verification based on overall pipeline score of {overall_score}%"
            ),
            recruiter_tips=RecruiterTipsBlock(
                verify=["Resume timeline matches database registration"],
                challenge=["Challenge core technical competency claims"],
                ignore=["Non-technical extracurricular details"]
            ),
            interview_questions=InterviewQuestionsBlock(
                technical=[default_question],
                behavioural=[default_question],
                projects=[default_question],
                architecture=[default_question],
                problem_solving=[default_question],
                weak_areas=[default_question],
                hidden_talent_validation=[default_question],
                follow_up_questions=[default_question]
            ),
            interview_flow=InterviewFlowBlock(
                introduction="Introduction & Agenda mapping (5 mins)",
                technical="Core Python & coding assessment (15 mins)",
                projects="Resume projects review (10 mins)",
                system_design="API structure & DB architecture design (10 mins)",
                behaviour="Behavioral alignment questions (5 mins)",
                closing="Closing questions & next steps (5 mins)"
            )
        )


interview_service = InterviewService()
