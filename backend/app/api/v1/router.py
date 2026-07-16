from fastapi import APIRouter
from backend.app.api.v1.endpoints import health
from backend.app.api.v1.endpoints.auth.router import router as auth_router
from backend.app.api.v1.endpoints.jobs.router import router as jobs_router
from backend.app.api.v1.endpoints.resumes.router import router as resumes_router
from backend.app.api.v1.endpoints.intelligence.router import router as intelligence_router
from backend.app.api.v1.endpoints.candidates.router import router as candidates_router
from backend.app.api.v1.endpoints.dashboard import router as dashboard_router
from backend.app.api.v1.endpoints.analytics.router import router as analytics_router
from backend.app.ai.copilot.router import router as copilot_router
from backend.app.ai.interview.router import router as interview_router

api_router = APIRouter()
api_router.include_router(health.router, prefix="/health", tags=["health"])
api_router.include_router(auth_router, prefix="/auth", tags=["auth"])
api_router.include_router(jobs_router, prefix="/jobs", tags=["jobs"])
api_router.include_router(resumes_router, prefix="/resumes", tags=["resumes"])
api_router.include_router(intelligence_router, prefix="/intelligence", tags=["intelligence"])
api_router.include_router(candidates_router, prefix="/candidates", tags=["candidates"])
api_router.include_router(dashboard_router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(analytics_router, prefix="/analytics", tags=["analytics"])
api_router.include_router(copilot_router, prefix="/ai/copilot", tags=["ai-copilot"])
api_router.include_router(interview_router, prefix="/ai/interview", tags=["ai-interview"])
