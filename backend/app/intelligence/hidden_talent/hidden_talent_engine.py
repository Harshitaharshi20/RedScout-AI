from typing import Dict, Any, Optional
import logging
from backend.app.ai.client.gemini_client import GeminiClient
from backend.app.ai.prompts.hidden_talent_prompt import HiddenTalentPrompt
from backend.app.ai.parser.response_parser import ResponseParser
from backend.app.ai.validators.json_validator import JSONValidator
from backend.app.ai.exceptions.ai_exceptions import AIException
from backend.app.intelligence.types.intelligence_types import HiddenTalentResult

logger = logging.getLogger(__name__)

class HiddenTalentEngine:
    def __init__(self):
        self.prompt = HiddenTalentPrompt()
        self.client = GeminiClient(
            model_name=self.prompt.metadata.model,
            temperature=self.prompt.metadata.temperature
        )

    async def generate(self, job: Dict[str, Any], candidate: Dict[str, Any]) -> Optional[HiddenTalentResult]:
        req = self.prompt.build(job_profile=job, candidate_profile=candidate)
        try:
            ai_result = await self.client.generate_async(self.prompt.metadata.name, req)
            clean_json = ResponseParser.extract_json_block(ai_result.raw_response)
            
            required_keys = ["adjacent_skills", "career_transition_score", "hidden_talent_bonus"]
            validation = JSONValidator.validate(clean_json, required_keys)
            
            if validation.is_valid:
                return HiddenTalentResult(**validation.data)
                
            logger.error(f"Hidden Talent validation failed: {validation.errors}")
            return None
        except AIException as e:
            logger.error(f"Hidden Talent generation failed: {str(e)}")
            return None

hidden_talent_engine = HiddenTalentEngine()
