from pydantic import BaseModel, Field
from typing import List, Dict, Optional
import uuid


# ── Request Schemas ──────────────────────────────────────────────────────────

class InterviewRequest(BaseModel):
    job_id: uuid.UUID
    candidate_id: uuid.UUID


# ── Nested Response Models ───────────────────────────────────────────────────

class RadarScoresBlock(BaseModel):
    communication: float = Field(..., description="Score from 1 to 5")
    technical: float = Field(..., description="Score from 1 to 5")
    leadership: float = Field(..., description="Score from 1 to 5")
    ownership: float = Field(..., description="Score from 1 to 5")
    learning: float = Field(..., description="Score from 1 to 5")
    culture: float = Field(..., description="Score from 1 to 5")


class HiringRecommendationBlock(BaseModel):
    decision: str = Field(..., description="Green | Yellow | Red")
    confidence: int = Field(..., description="Percentage confidence 0-100")
    reason: str


class RecruiterTipsBlock(BaseModel):
    verify: List[str] = Field(..., description="What to verify on resume")
    challenge: List[str] = Field(..., description="What to challenge the candidate on")
    ignore: List[str] = Field(..., description="What to ignore/not focus on")


class InterviewQuestion(BaseModel):
    question: str
    why_ask: str
    expected_answer: str
    red_flags: List[str]
    rubric: Dict[str, str] = Field(
        ...,
        description="Rubric keys '1' through '5' explaining scoring criteria"
    )


class InterviewQuestionsBlock(BaseModel):
    technical: List[InterviewQuestion]
    behavioural: List[InterviewQuestion]
    projects: List[InterviewQuestion]
    architecture: List[InterviewQuestion]
    problem_solving: List[InterviewQuestion]
    weak_areas: List[InterviewQuestion]
    hidden_talent_validation: List[InterviewQuestion]
    follow_up_questions: List[InterviewQuestion]


class InterviewFlowBlock(BaseModel):
    introduction: str
    technical: str
    projects: str
    system_design: str
    behaviour: str
    closing: str


# ── Full Response Schema ─────────────────────────────────────────────────────

class InterviewResponse(BaseModel):
    executive_summary: str
    strengths: List[str]
    risks: List[str]
    radar_scores: RadarScoresBlock
    difficulty_level: str
    recommended_duration_minutes: int
    expected_salary_confidence: str
    hiring_recommendation: HiringRecommendationBlock
    recruiter_tips: RecruiterTipsBlock
    interview_questions: InterviewQuestionsBlock
    interview_flow: InterviewFlowBlock
