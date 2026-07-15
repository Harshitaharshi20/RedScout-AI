from datetime import datetime, timezone
import json
from backend.app.ai.types.ai_types import PromptMetadata, PromptRequest
from backend.app.ai.prompts.base_prompt import BasePrompt

class HiddenTalentPrompt(BasePrompt):
    @property
    def metadata(self) -> PromptMetadata:
        return PromptMetadata(
            name="HiddenTalentDetection",
            version="1.0.0",
            schema_version="1.0.0",
            model="gemini-1.5-flash",
            temperature=0.4,
            created_date=datetime(2026, 7, 13, tzinfo=timezone.utc),
            purpose="Detects transferable skills and growth potential based on job gaps"
        )

    def build(self, job_profile: dict, candidate_profile: dict) -> PromptRequest:
        prompt_text = f"""
You are an expert AI talent recruiter discovering 'Hidden Talent'. 
Compare the Job Requirements with the Candidate Profile. 
Identify skills the candidate DOES NOT explicitly have, but COULD easily learn based on their adjacent skills (e.g., knows React -> can learn Vue quickly).

Return ONLY a valid JSON object matching this schema exactly (no markdown formatting, no code blocks).

Schema:
{{
  "adjacent_skills": ["skill1"],
  "transferable_skills": ["skill1"],
  "growth_potential": "string (summary of potential)",
  "career_transition_score": 0.0 to 1.0 (float - how easily they could transition into this role),
  "learning_ability": "string (evidence of fast learning from past experience)",
  "confidence": 0.0 to 1.0,
  "reasoning": "string (Why this candidate is a hidden gem)",
  "hidden_talent_bonus": 0.0 to 0.2 (float - bonus points to add to their ranking)
}}

Job Profile:
{json.dumps(job_profile)}

Candidate Profile:
{json.dumps(candidate_profile)}
"""
        return PromptRequest(prompt_text=prompt_text)
