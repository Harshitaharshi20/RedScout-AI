from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Optional

# Resolve the .env path relative to this file: settings.py -> core/ -> app/ -> backend/.env
ENV_FILE_PATH = Path(__file__).resolve().parent.parent.parent / ".env"

class Settings(BaseSettings):
    APP_NAME: str = "RedScout AI"
    APP_VERSION: str = "0.1.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    
    API_V1_STR: str = "/api/v1"
    
    DATABASE_URL: Optional[str] = None
    
    JWT_SECRET: str = "placeholder_secret"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60
    
    GOOGLE_API_KEY: Optional[str] = None
    EMBEDDING_MODEL: str = "models/embedding-001"
    FAISS_INDEX_PATH: str = "./faiss_index"
    
    UPLOAD_DIRECTORY: str = "./uploads"
    MAX_UPLOAD_SIZE: int = 10485760 # 10MB
    
    # AI Infrastructure Settings
    AI_DEFAULT_MODEL: str = "gemini-1.5-flash"
    AI_DEFAULT_TEMPERATURE: float = 0.2
    AI_MAX_RETRIES: int = 2
    AI_TIMEOUT_SECONDS: int = 30
    
    # Intelligence Engine Settings
    AI_EMBEDDING_MODEL: str = "all-MiniLM-L6-v2"
    FAISS_INDEX_PATH: str = "./faiss_index.bin"
    FAISS_RETRIEVAL_POOL: int = 50  # Number of candidates retrieved from FAISS before re-ranking
    
    ALLOWED_ORIGINS: List[str] = ["http://localhost", "http://localhost:3000"]
    LOG_LEVEL: str = "INFO"

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE_PATH),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

settings = Settings()

