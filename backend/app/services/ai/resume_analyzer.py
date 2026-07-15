from typing import Dict, Any, Optional
from datetime import datetime, timezone
import logging
from backend.app.ai.client.gemini_client import GeminiClient
from backend.app.ai.prompts.resume_prompt import ResumeIntelligencePrompt
from backend.app.ai.parser.response_parser import ResponseParser
from backend.app.ai.validators.json_validator import JSONValidator
from backend.app.ai.exceptions.ai_exceptions import AIException

logger = logging.getLogger(__name__)

class AIResumeAnalysisService:
    def __init__(self):
        self.prompt = ResumeIntelligencePrompt()
        self.client = GeminiClient(
            model_name=self.prompt.metadata.model,
            temperature=self.prompt.metadata.temperature
        )

    async def analyze_resume(self, resume_text: str) -> Optional[Dict[str, Any]]:
        req = self.prompt.build(resume_text=resume_text)
        
        try:
            ai_result = await self.client.generate_async(self.prompt.metadata.name, req)
            clean_json_str = ResponseParser.extract_json_block(ai_result.raw_response)
            
            required_keys = ["candidate_summary", "technical_skills", "experience", "education"]
            validation = JSONValidator.validate(clean_json_str, required_keys)
            
            if not validation.is_valid:
                logger.error(f"AI response failed schema validation: {validation.errors}")
                return None
                
            data = validation.data
            data["_meta"] = {
                "processing_timestamp": datetime.now(timezone.utc).isoformat(),
                "ai_model_used": ai_result.model_used,
                "latency_seconds": ai_result.latency_seconds,
                "prompt_version": self.prompt.metadata.version
            }
            return data
            
        except AIException as e:
            logger.error(f"AI Pipeline failed for Resume Analysis: {str(e)}")
            return None

ai_resume_service = AIResumeAnalysisService()
