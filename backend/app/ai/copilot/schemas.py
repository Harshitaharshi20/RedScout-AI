from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import uuid


# ── Request ──────────────────────────────────────────────────────────────────

class CopilotRequest(BaseModel):
    job_id: uuid.UUID
    candidate_id: uuid.UUID


# ── Nested Response Models ───────────────────────────────────────────────────

class RecommendationBlock(BaseModel):
    decision: str          # Hire | Strong Hire | Hold | Reject
    confidence: int
    reason: str

class ScoreBreakdownBlock(BaseModel):
    overall_score: float
    semantic_score: float
    skill_score: float
    experience_score: float
    hidden_talent_bonus: float
    confidence: float

class HiddenTalentBlock(BaseModel):
    detected: bool
    bonus: float
    reason: str
    skills: List[str]

class HiringRiskBlock(BaseModel):
    overall: str           # Low | Medium | High
    technical: str
    communication: str
    leadership: str
    growth: str
    mitigation: List[str]

class GrowthPredictionBlock(BaseModel):
    learning_speed: str
    adaptability: str
    leadership: str
    promotion_potential: str
    future_growth: str

class InterviewQuestionsBlock(BaseModel):
    technical: List[str]
    behavioral: List[str]
    projects: List[str]
    system_design: List[str]
    weak_areas: List[str]

class UpskillingPlanBlock(BaseModel):
    priority: List[str]
    estimated_time: str
    expected_outcome: str


# ── Full Copilot Response ────────────────────────────────────────────────────

class CopilotResponse(BaseModel):
    executive_summary: str
    recommendation: RecommendationBlock
    score_breakdown: ScoreBreakdownBlock
    strengths: List[str]
    weaknesses: List[str]
    missing_skills: List[str]
    transferable_skills: List[str]
    hidden_talent: HiddenTalentBlock
    hiring_risk: HiringRiskBlock
    growth_prediction: GrowthPredictionBlock
    interview_focus: List[str]
    interview_questions: InterviewQuestionsBlock
    upskilling_plan: UpskillingPlanBlock
    recruiter_notes: List[str]
    final_verdict: str
