from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Any
from backend.app.database.session import get_db_session
from backend.app.schemas.auth.schemas import RegisterRequest, LoginRequest, AuthResponse, TokenResponse, UserResponse, RefreshTokenRequest, ErrorResponse
from backend.app.services.auth.service import auth_service
from backend.app.api.deps import get_current_active_user
from backend.app.models.user import User

router = APIRouter()

def success_response(data: Any, message: str = "Success"):
    return {"success": True, "message": message, "data": data}

@router.post("/register", status_code=status.HTTP_201_CREATED, responses={400: {"model": ErrorResponse}})
async def register(req: RegisterRequest, db: AsyncSession = Depends(get_db_session)):
    """Register a new organization and admin user."""
    auth_data = await auth_service.register(db, req)
    return success_response(data=auth_data, message="Workspace registered successfully")

@router.post("/login", responses={401: {"model": ErrorResponse}, 403: {"model": ErrorResponse}})
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db_session)):
    """Authenticate and receive tokens."""
    auth_data = await auth_service.login(db, req)
    return success_response(data=auth_data, message="Login successful")

@router.post("/refresh", responses={401: {"model": ErrorResponse}})
async def refresh_token(req: RefreshTokenRequest, db: AsyncSession = Depends(get_db_session)):
    """Refresh access token using refresh token."""
    token_data = await auth_service.refresh(db, req.refresh_token)
    return success_response(data=token_data, message="Tokens refreshed successfully")

@router.get("/me")
async def get_me(current_user: User = Depends(get_current_active_user)):
    """Get current authenticated user profile."""
    return success_response(data=UserResponse.model_validate(current_user), message="Profile retrieved successfully")

