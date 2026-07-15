from datetime import datetime, timezone
import json
from backend.app.ai.types.ai_types import PromptMetadata, PromptRequest
from backend.app.ai.prompts.base_prompt import BasePrompt

class JobIntelligencePrompt(BasePrompt):
    @property
    def metadata(self) -> PromptMetadata:
        return PromptMetadata(
            name="JobIntelligenceExtraction",
            version="1.0.0",
            schema_version="1.0.0",
            model="gemini-2.0-flash",
            temperature=0.2,
            created_date=datetime(2026, 7, 13, tzinfo=timezone.utc),
            purpose="Extracts standardized JSON job requirements from unstructured JD text"
        )

    def build(self, description: str, context: dict) -> PromptRequest:
        prompt_text = f"""
You are an expert technical recruiter and AI talent matcher. 
Please analyze the following Job Description and context.
Extract and structure the requirements into JSON format ONLY.

Return ONLY a valid JSON object matching this schema exactly (no markdown formatting, no code blocks, just raw JSON).

Schema:
{{
  "job_summary": "string (2-3 sentences max)",
  "required_skills": ["skill1", "skill2"],
  "preferred_skills": ["skill3", "skill4"],
  "experience_level": "string (e.g., '3-5 years', 'Senior', etc)",
  "education": "string",
  "responsibilities": ["resp1", "resp2"],
  "nice_to_have": ["nice1"],
  "soft_skills": ["soft1"],
  "keywords": ["key1"],
  "technologies": ["tech1"],
  "seniority": "string",
  "confidence_score": 0.0 to 1.0 (float representing your confidence in extraction)
}}

Context Metadata: {json.dumps(context)}

Job Description:
{description}
"""
        return PromptRequest(prompt_text=prompt_text)
