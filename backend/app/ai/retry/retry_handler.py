import asyncio
from typing import Callable, Awaitable, Any
from backend.app.ai.exceptions.ai_exceptions import AIException, PromptValidationException, InvalidAIResponseException
from backend.app.ai.logging.ai_logger import AILogger

class RetryHandler:
    def __init__(self, max_retries: int = 2, base_delay: float = 1.0):
        self.max_retries = max_retries
        self.base_delay = base_delay

    async def execute_with_retry(self, prompt_name: str, func: Callable[[], Awaitable[Any]]) -> Any:
        attempt = 0
        while attempt <= self.max_retries:
            try:
                return await func()
            except (PromptValidationException, InvalidAIResponseException) as unrecoverable:
                # Do not retry structural/validation flaws that won't fix themselves
                raise unrecoverable
            except Exception as e:
                attempt += 1
                if attempt > self.max_retries:
                    raise e
                AILogger.log_retry(prompt_name, attempt, str(e))
                # Exponential backoff
                await asyncio.sleep(self.base_delay * (2 ** (attempt - 1)))
