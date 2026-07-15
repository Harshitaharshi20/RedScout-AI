import os
import google.generativeai as genai
from fastapi import APIRouter, Depends, Response, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from backend.app.core.settings import settings
from backend.app.database.session import get_db_session
from backend.app.core.logging import logger
from backend.app.intelligence.vectorstore.faiss_manager import faiss_manager, faiss

router = APIRouter()

class HealthResponse(BaseModel):
    status: str
    version: str
    database: str | None = None
    gemini: str | None = None
    faiss: str | None = None
    uploads: str | None = None

@router.get("/", response_model=HealthResponse, summary="General Health Check")
async def health_check(response: Response, db: AsyncSession = Depends(get_db_session)) -> HealthResponse:
    """General health check reporting details of all components."""
    db_status = "Database Not Ready"
    db_healthy = False
    try:
        if settings.DATABASE_URL:
            await db.execute(text("SELECT 1"))
            db_status = "Database Ready"
            db_healthy = True
        else:
            db_status = "Database Connection URL Not Configured"
    except Exception as e:
        logger.error(f"Health DB probe failed: {str(e)}")
        db_status = f"Database Error: {str(e)}"

    # Check Gemini API status (non-blocking)
    gemini_status = "Not Configured"
    if settings.GOOGLE_API_KEY:
        try:
            # Configure and verify model initialization
            genai.configure(api_key=settings.GOOGLE_API_KEY)
            _ = genai.GenerativeModel(settings.AI_DEFAULT_MODEL)
            gemini_status = "Configured & Ready"
        except Exception as e:
            gemini_status = f"Configuration Error: {str(e)}"

    # Check FAISS index status
    faiss_status = "Not Ready"
    if faiss is not None:
        if faiss_manager.index is not None:
            faiss_status = f"Loaded ({faiss_manager.index.ntotal} vectors)"
        else:
            faiss_status = "Ready (Empty Index)"
    else:
        faiss_status = "Module Not Installed"

    # Check Uploads folder accessibility
    uploads_status = "Not Accessible"
    try:
        os.makedirs(settings.UPLOAD_DIRECTORY, exist_ok=True)
        if os.path.exists(settings.UPLOAD_DIRECTORY):
            # Test write access by writing a dummy file
            test_file = os.path.join(settings.UPLOAD_DIRECTORY, ".health_probe")
            with open(test_file, "w") as f:
                f.write("ok")
            os.remove(test_file)
            uploads_status = "Writeable"
        else:
            uploads_status = "Directory Creation Failed"
    except Exception as e:
        uploads_status = f"Access Error: {str(e)}"

    # Determine overall status
    is_healthy = db_healthy and faiss is not None and uploads_status == "Writeable"
    status_str = "ok" if is_healthy else "degraded"
    
    if not is_healthy:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE

    return HealthResponse(
        status=status_str,
        version=settings.APP_VERSION,
        database=db_status,
        gemini=gemini_status,
        faiss=faiss_status,
        uploads=uploads_status
    )

@router.get("/live", response_model=HealthResponse, summary="Liveness Probe")
async def liveness_check() -> HealthResponse:
    """Check if the service is running (minimal probe, no DB/ext dependencies)."""
    return HealthResponse(status="ok", version=settings.APP_VERSION)

@router.get("/ready", response_model=HealthResponse, summary="Readiness Probe")
async def readiness_check(response: Response, db: AsyncSession = Depends(get_db_session)) -> HealthResponse:
    """Readiness probe checking critical database and vector services before accepting traffic."""
    db_healthy = False
    db_status = "Database Not Ready"
    try:
        if settings.DATABASE_URL:
            await db.execute(text("SELECT 1"))
            db_healthy = True
            db_status = "Database Ready"
    except Exception as e:
        logger.error(f"Readiness DB probe failed: {str(e)}")
        db_status = f"Database Error: {str(e)}"

    faiss_ready = faiss is not None
    faiss_status = "FAISS Ready" if faiss_ready else "FAISS Not Installed"

    is_ready = db_healthy and faiss_ready
    status_str = "ok" if is_ready else "not_ready"
    
    if not is_ready:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        
    return HealthResponse(
        status=status_str,
        version=settings.APP_VERSION,
        database=db_status,
        faiss=faiss_status
    )
