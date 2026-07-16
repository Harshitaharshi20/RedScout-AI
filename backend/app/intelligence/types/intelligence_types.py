from typing import List, Dict, Any, Optional
from pydantic import BaseModel

class RankingBreakdown(BaseModel):
    semantic_score: float
    skill_score: float
    experience_score: float
    education_score: float
    project_score: float
    certification_score: float
    language_score: float
    soft_skill_score: float
    hidden_talent_bonus: Optional[float] = 0.0
    hidden_talent_reason: Optional[str] = None
    hidden_talent_skills: Optional[List[str]] = None

class RankingResult(BaseModel):
    overall_score: float
    confidence: float
    breakdown: RankingBreakdown

class HiddenTalentResult(BaseModel):
    adjacent_skills: List[str]
    transferable_skills: List[str]
    growth_potential: str
    career_transition_score: float
    learning_ability: str
    confidence: float
    reasoning: str
    hidden_talent_bonus: float

class ExplanationResult(BaseModel):
    strengths: List[str]
    weaknesses: List[str]
    missing_skills: List[str]
    why_ranked_high: str
    suggested_interview_questions: List[str]
    risk_areas: List[str]
    improvement_suggestions: List[str]

class CandidateMatchOutput(BaseModel):
    candidate_id: str
    candidate_name: Optional[str] = None
    ranking: RankingResult
    hidden_talent: Optional[HiddenTalentResult] = None
    explanation: Optional[ExplanationResult] = None
