from typing import Dict, Any, Optional
import logging
from backend.app.ai.client.gemini_client import GeminiClient
from backend.app.ai.prompts.explainability_prompt import ExplainabilityPrompt
from backend.app.ai.parser.response_parser import ResponseParser
from backend.app.ai.validators.json_validator import JSONValidator
from backend.app.ai.exceptions.ai_exceptions import AIException
from backend.app.intelligence.types.intelligence_types import ExplanationResult

logger = logging.getLogger(__name__)

class ExplanationEngine:
    def __init__(self):
        self.prompt = ExplainabilityPrompt()
        self.client = GeminiClient(
            model_name=self.prompt.metadata.model,
            temperature=self.prompt.metadata.temperature
        )

    async def generate(self, job: Dict[str, Any], candidate: Dict[str, Any], ranking: Dict[str, Any]) -> Optional[ExplanationResult]:
        req = self.prompt.build(job_profile=job, candidate_profile=candidate, ranking_result=ranking)
        try:
            ai_result = await self.client.generate_async(self.prompt.metadata.name, req)
            clean_json = ResponseParser.extract_json_block(ai_result.raw_response)
            
            required_keys = ["strengths", "weaknesses", "suggested_interview_questions"]
            validation = JSONValidator.validate(clean_json, required_keys)
            
            if validation.is_valid:
                return ExplanationResult(**validation.data)
                
            logger.error(f"Explainability validation failed: {validation.errors}")
            return None
        except AIException as e:
            logger.error(f"Explanation generation failed: {str(e)}")
            return None

explanation_engine = ExplanationEngine()
