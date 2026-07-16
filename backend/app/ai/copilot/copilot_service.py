"""
AI Recruiter Copilot — Service Layer

Orchestrates the complete hiring report generation by:
1. Loading Job + Candidate from PostgreSQL
2. Loading the persisted CandidateMatch (scores) + Explanation
3. Assembling all evidence into a single prompt
4. Calling the existing GeminiClient
5. Parsing the JSON response into a typed CopilotResponse
"""

import uuid
import json
import logging
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from backend.app.ai.client.gemini_client import GeminiClient
from backend.app.ai.types.ai_types import PromptRequest, AIResult
from backend.app.ai.copilot.copilot_prompt import (
    COPILOT_SYSTEM_INSTRUCTION,
    build_copilot_prompt,
)
from backend.app.ai.copilot.schemas import CopilotResponse
from backend.app.models.job import Job
from backend.app.models.candidate import Candidate
from backend.app.models.candidate_match import CandidateMatch
from backend.app.models.explanation import Explanation

logger = logging.getLogger(__name__)


class CopilotService:
    """Stateless service — one method, one report."""

    def __init__(self):
        self.client = GeminiClient(temperature=0.3)

    # ── Public API ───────────────────────────────────────────────────────

    async def generate_report(
        self,
        db: AsyncSession,
        job_id: uuid.UUID,
        candidate_id: uuid.UUID,
        org_id: uuid.UUID,
    ) -> CopilotResponse:
        """
        End-to-end copilot pipeline:
        Load → Assemble → Call LLM → Parse → Return
        """

        # ── Step 1 & 2: Load entities ────────────────────────────────────
        job = await self._load_job(db, job_id, org_id)
        if not job:
            raise ValueError(f"Job {job_id} not found in organization")

        candidate = await self._load_candidate(db, candidate_id, org_id)
        if not candidate:
            raise ValueError(f"Candidate {candidate_id} not found in organization")

        match = await self._load_match(db, job_id, candidate_id)
        explanation = await self._load_explanation(db, match.id) if match else None

        # ── Step 3: Extract evidence from persisted data ─────────────────
        job_requirements = job.structured_requirements or {}
        candidate_profile = candidate.structured_profile or {}

        # Resume summary from structured profile
        resume_summary = candidate_profile.get(
            "candidate_summary",
            candidate_profile.get("summary", "No summary available"),
        )

        # Scores from the match record (fallback to 0 if no match exists)
        semantic_score = float(match.semantic_score or 0.0) if match else 0.0
        skill_score = float(match.skill_match_score or 0.0) if match else 0.0
        experience_score = float(match.experience_score or 0.0) if match else 0.0
        education_score = float(match.education_score or 0.0) if match else 0.0
        project_score = float(match.project_score or 0.0) if match else 0.0
        overall_score = float(match.overall_score or 0.0) if match else 0.0
        confidence_score = float(match.confidence_score or 0.0) if match else 0.0

        # Hidden talent from JSONB field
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

        # Explanation fields
        expl_strengths = explanation.strengths if explanation else []
        expl_weaknesses = explanation.weaknesses if explanation else []
        expl_missing = explanation.missing_skills if explanation else []
        expl_why = explanation.summary if explanation else ""
        expl_risk = []  # Explanation model doesn't have risk_areas column
        expl_interview = explanation.interview_focus_areas if explanation else []
        expl_improvement = []  # Not stored directly

        # ── Step 4: Build prompt ─────────────────────────────────────────
        prompt_text = build_copilot_prompt(
            job_title=job.title,
            job_description=job.description_raw,
            job_requirements=job_requirements,
            candidate_name=candidate.name,
            candidate_profile=candidate_profile,
            resume_summary=str(resume_summary),
            semantic_score=semantic_score,
            skill_score=skill_score,
            experience_score=experience_score,
            education_score=education_score,
            project_score=project_score,
            overall_score=overall_score,
            confidence=confidence_score,
            hidden_talent_bonus=hidden_talent_bonus,
            hidden_talent_reason=hidden_talent_reason,
            hidden_talent_skills=hidden_talent_skills,
            explanation_strengths=expl_strengths or [],
            explanation_weaknesses=expl_weaknesses or [],
            explanation_missing_skills=expl_missing or [],
            explanation_why_ranked=expl_why or "",
            explanation_risk_areas=expl_risk,
            explanation_interview_questions=expl_interview or [],
            explanation_improvement_suggestions=expl_improvement,
        )

        request = PromptRequest(
            system_instruction=COPILOT_SYSTEM_INSTRUCTION,
            prompt_text=prompt_text,
        )

        # ── Step 5: Call LLM ─────────────────────────────────────────────
        ai_result: AIResult = await self.client.generate_async(
            "CopilotReport", request
        )

        # ── Step 6: Parse response ───────────────────────────────────────
        return self._parse_response(
            ai_result,
            overall_score=overall_score,
            semantic_score=semantic_score,
            skill_score=skill_score,
            experience_score=experience_score,
            hidden_talent_bonus=hidden_talent_bonus,
            confidence=confidence_score,
        )

    # ── Data Loading ─────────────────────────────────────────────────────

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

    # ── Response Parsing ─────────────────────────────────────────────────

    def _parse_response(
        self,
        ai_result: AIResult,
        overall_score: float,
        semantic_score: float,
        skill_score: float,
        experience_score: float,
        hidden_talent_bonus: float,
        confidence: float,
    ) -> CopilotResponse:
        """
        Parse the LLM JSON response. If the LLM returns malformed JSON,
        fall back to a safe structured response using the real scores.
        """
        raw = ai_result.raw_response.strip()

        # Strip markdown code fences if present
        if raw.startswith("```"):
            lines = raw.split("\n")
            raw = "\n".join(lines[1:-1]) if len(lines) > 2 else raw

        try:
            data = json.loads(raw)
            # Ensure score_breakdown uses the REAL pipeline scores, not LLM invention
            data["score_breakdown"] = {
                "overall_score": overall_score,
                "semantic_score": semantic_score,
                "skill_score": skill_score,
                "experience_score": experience_score,
                "hidden_talent_bonus": hidden_talent_bonus,
                "confidence": confidence,
            }
            return CopilotResponse(**data)
        except (json.JSONDecodeError, Exception) as e:
            logger.warning(f"Copilot LLM returned invalid JSON, using fallback: {e}")
            return self._fallback_response(
                overall_score, semantic_score, skill_score,
                experience_score, hidden_talent_bonus, confidence,
            )

    def _fallback_response(
        self,
        overall_score: float,
        semantic_score: float,
        skill_score: float,
        experience_score: float,
        hidden_talent_bonus: float,
        confidence: float,
    ) -> CopilotResponse:
        """Produce a safe fallback when the LLM output cannot be parsed."""
        decision = "Hold"
        if overall_score >= 80:
            decision = "Strong Hire"
        elif overall_score >= 60:
            decision = "Hire"
        elif overall_score < 40:
            decision = "Reject"

        return CopilotResponse(
            executive_summary=(
                f"Candidate evaluated with an overall score of {overall_score:.1f}. "
                f"Semantic similarity: {semantic_score:.1f}, Skill match: {skill_score:.1f}. "
                f"AI-generated detailed analysis was unavailable; scores are from the ranking pipeline."
            ),
            recommendation={
                "decision": decision,
                "confidence": int(confidence * 100) if confidence <= 1 else int(confidence),
                "reason": f"Based on overall pipeline score of {overall_score:.1f}",
            },
            score_breakdown={
                "overall_score": overall_score,
                "semantic_score": semantic_score,
                "skill_score": skill_score,
                "experience_score": experience_score,
                "hidden_talent_bonus": hidden_talent_bonus,
                "confidence": confidence,
            },
            strengths=["Pipeline scores available for review"],
            weaknesses=["Detailed AI analysis could not be generated"],
            missing_skills=[],
            transferable_skills=[],
            hidden_talent={
                "detected": hidden_talent_bonus > 0,
                "bonus": hidden_talent_bonus,
                "reason": "See pipeline hidden talent analysis",
                "skills": [],
            },
            hiring_risk={
                "overall": "Medium",
                "technical": "Requires manual review",
                "communication": "Not enough evidence available",
                "leadership": "Not enough evidence available",
                "growth": "Not enough evidence available",
                "mitigation": ["Conduct in-depth technical interview"],
            },
            growth_prediction={
                "learning_speed": "Not enough evidence available",
                "adaptability": "Not enough evidence available",
                "leadership": "Not enough evidence available",
                "promotion_potential": "Not enough evidence available",
                "future_growth": "Not enough evidence available",
            },
            interview_focus=["Technical skills validation", "Experience verification"],
            interview_questions={
                "technical": ["Validate core technical skills from resume"],
                "behavioral": ["Assess collaboration and communication"],
                "projects": ["Discuss most impactful project"],
                "system_design": ["Evaluate architecture thinking"],
                "weak_areas": ["Probe identified skill gaps"],
            },
            upskilling_plan={
                "priority": ["Review after detailed interview"],
                "estimated_time": "To be determined",
                "expected_outcome": "To be determined",
            },
            recruiter_notes=[
                "AI detailed analysis unavailable — fallback scores used",
                f"Overall pipeline score: {overall_score:.1f}",
            ],
            final_verdict=(
                f"Candidate received an overall score of {overall_score:.1f} from the "
                f"ranking pipeline. A detailed AI hiring report could not be generated. "
                f"Recommend manual review based on the pipeline score breakdown."
            ),
        )


copilot_service = CopilotService()
