from datetime import datetime, timezone
import json
from backend.app.ai.types.ai_types import PromptMetadata, PromptRequest
from backend.app.ai.prompts.base_prompt import BasePrompt

class ExplainabilityPrompt(BasePrompt):
    @property
    def metadata(self) -> PromptMetadata:
        return PromptMetadata(
            name="CandidateExplainability",
            version="1.0.0",
            schema_version="1.0.0",
            model="gemini-1.5-flash",
            temperature=0.2,
            created_date=datetime(2026, 7, 13, tzinfo=timezone.utc),
            purpose="Generates recruiter-friendly explanations for candidate ranking"
        )

    def build(self, job_profile: dict, candidate_profile: dict, ranking_result: dict) -> PromptRequest:
        prompt_text = f"""
You are an expert technical recruiter preparing interview notes for a hiring manager.
Analyze the Match between the Candidate and the Job, considering the mathematical Ranking Result.

Return ONLY a valid JSON object matching this schema exactly (no markdown formatting).

Schema:
{{
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1"],
  "missing_skills": ["skill1"],
  "why_ranked_high": "string (Explain every significant score component contributing to the overall_score. You MUST explicitly reference the specific score values from the Ranking Algorithm Result such as semantic_score, skill_score, experience_score, etc. If hidden_talent_bonus > 0, you MUST explicitly explain why, what transferable skills were detected, and how much bonus it contributed. Be highly specific and analytical. Avoid generic wording like 'Strong candidate'.)",
  "suggested_interview_questions": ["q1", "q2"],
  "risk_areas": ["risk1"],
  "improvement_suggestions": ["suggestion1"]
}}

Job Profile: {json.dumps(job_profile)}
Candidate Profile: {json.dumps(candidate_profile)}
Ranking Algorithm Result: {json.dumps(ranking_result)}
"""
        return PromptRequest(prompt_text=prompt_text)
