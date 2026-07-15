from typing import Dict, Any, Optional
from datetime import datetime, timezone
import logging
from backend.app.ai.client.gemini_client import GeminiClient
from backend.app.ai.prompts.job_prompt import JobIntelligencePrompt
from backend.app.ai.parser.response_parser import ResponseParser
from backend.app.ai.validators.json_validator import JSONValidator
from backend.app.ai.exceptions.ai_exceptions import AIException

logger = logging.getLogger(__name__)

class AIJobAnalysisService:
    def __init__(self):
        self.prompt = JobIntelligencePrompt()
        self.client = GeminiClient(
            model_name=self.prompt.metadata.model,
            temperature=self.prompt.metadata.temperature
        )

    async def analyze_jd(self, description: str, metadata: dict) -> Optional[Dict[str, Any]]:
        # 1. Build prompt via Manager
        req = self.prompt.build(description=description, context=metadata)
        
        try:
            # 2. Execute via reusable client (handles retries, metrics, logging automatically)
            ai_result = await self.client.generate_async(self.prompt.metadata.name, req)
            
            # 3. Parse and Strip Markdown via Parser
            clean_json_str = ResponseParser.extract_json_block(ai_result.raw_response)
            
            # 4. Validate JSON Schema via Validator
            required_keys = ["job_summary", "required_skills", "experience_level"]
            validation = JSONValidator.validate(clean_json_str, required_keys)
            
            if not validation.is_valid:
                logger.error(f"AI response failed schema validation: {validation.errors}")
                return None
                
            data = validation.data
            # Inject tracking metadata
            data["_meta"] = {
                "processing_timestamp": datetime.now(timezone.utc).isoformat(),
                "ai_model_used": ai_result.model_used,
                "latency_seconds": ai_result.latency_seconds,
                "prompt_version": self.prompt.metadata.version
            }
            return data
            
        except AIException as e:
            logger.error(f"AI Pipeline failed for Job Analysis: {str(e)}")
            return None

ai_job_service = AIJobAnalysisService()
