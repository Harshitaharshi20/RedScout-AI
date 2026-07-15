from typing import Dict, Any, List
from backend.app.intelligence.types.intelligence_types import RankingResult, RankingBreakdown

class RankingEngine:
    def __init__(self):
        # Weights for the algorithm
        self.weights = {
            "semantic": 0.40,
            "skill": 0.30,
            "experience": 0.15,
            "education": 0.05,
            "project": 0.05,
            "certification": 0.02,
            "language": 0.01,
            "soft_skill": 0.02
        }

    def score(self, job: Dict[str, Any], candidate: Dict[str, Any], semantic_similarity: float) -> RankingResult:
        # 1. Semantic Score
        semantic_score = semantic_similarity

        # 2. Skill Overlap
        job_skills = set(job.get("required_skills", []))
        cand_skills = set(candidate.get("technical_skills", []))
        skill_score = len(job_skills.intersection(cand_skills)) / len(job_skills) if job_skills else 0.0

        # 3. Experience Overlap
        # Simplified for MVP: Score based on presence of experience entries vs job seniority
        exp_score = 0.5 if len(candidate.get("experience", [])) > 0 else 0.0
        
        # 4. Education, Projects, Certs (Heuristic scoring)
        edu_score = 1.0 if candidate.get("education") else 0.0
        proj_score = min(1.0, len(candidate.get("projects", [])) * 0.2)
        cert_score = min(1.0, len(candidate.get("certifications", [])) * 0.5)
        lang_score = min(1.0, len(candidate.get("languages", [])) * 0.5)
        
        # Soft skills
        job_soft = set(job.get("soft_skills", []))
        cand_soft = set(candidate.get("soft_skills", []))
        soft_score = len(job_soft.intersection(cand_soft)) / len(job_soft) if job_soft else 0.5

        # Calculate weighted sum
        overall = (
            semantic_score * self.weights["semantic"] +
            skill_score * self.weights["skill"] +
            exp_score * self.weights["experience"] +
            edu_score * self.weights["education"] +
            proj_score * self.weights["project"] +
            cert_score * self.weights["certification"] +
            lang_score * self.weights["language"] +
            soft_score * self.weights["soft_skill"]
        )

        breakdown = RankingBreakdown(
            semantic_score=semantic_score,
            skill_score=skill_score,
            experience_score=exp_score,
            education_score=edu_score,
            project_score=proj_score,
            certification_score=cert_score,
            language_score=lang_score,
            soft_skill_score=soft_score
        )

        return RankingResult(
            overall_score=overall,
            confidence=0.9, # Mock confidence for heuristic algorithms
            breakdown=breakdown
        )

ranking_engine = RankingEngine()
