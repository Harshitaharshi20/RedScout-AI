class AIException(Exception):
    """Base exception for all AI operations."""
    pass

class PromptValidationException(AIException):
    """Raised when prompt building fails."""
    pass

class JSONParsingException(AIException):
    """Raised when the AI response cannot be parsed as JSON."""
    pass

class GeminiConnectionException(AIException):
    """Raised when connection to Gemini fails."""
    pass

class GeminiTimeoutException(AIException):
    """Raised when Gemini times out."""
    pass

class InvalidAIResponseException(AIException):
    """Raised when the AI response does not match the expected schema."""
    pass
