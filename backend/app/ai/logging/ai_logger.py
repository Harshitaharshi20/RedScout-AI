import logging
from typing import Optional

logger = logging.getLogger("redscout.ai")

class AILogger:
    @staticmethod
    def log_call_start(prompt_name: str, model: str):
        logger.info(f"AI Call Started | Prompt: {prompt_name} | Model: {model}")

    @staticmethod
    def log_call_success(prompt_name: str, latency: float, retries: int):
        logger.info(f"AI Call Success | Prompt: {prompt_name} | Latency: {latency:.2f}s | Retries: {retries}")

    @staticmethod
    def log_call_failure(prompt_name: str, error: str, retries: int):
        logger.error(f"AI Call Failed | Prompt: {prompt_name} | Error: {error} | Retries: {retries}")
        
    @staticmethod
    def log_retry(prompt_name: str, attempt: int, error: str):
        logger.warning(f"AI Call Retry | Prompt: {prompt_name} | Attempt: {attempt} | Reason: {error}")
