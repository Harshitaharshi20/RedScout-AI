from backend.app.ai.exceptions.ai_exceptions import JSONParsingException

class ResponseParser:
    @staticmethod
    def extract_json_block(text: str) -> str:
        """Strips markdown and extracts the core JSON payload."""
        cleaned = text.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        if cleaned.startswith("```"):
            cleaned = cleaned[3:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        
        cleaned = cleaned.strip()
        
        if not cleaned:
            raise JSONParsingException("Extracted response was empty after markdown stripping.")
            
        return cleaned
