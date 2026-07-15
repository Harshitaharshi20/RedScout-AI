import logging
import sys
from backend.app.core.settings import settings

def setup_logging() -> logging.Logger:
    logging.basicConfig(
        level=settings.LOG_LEVEL,
        format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
        handlers=[logging.StreamHandler(sys.stdout)]
    )
    return logging.getLogger(settings.APP_NAME)

logger = setup_logging()
