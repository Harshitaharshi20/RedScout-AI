import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from backend.app.schemas.auth.schemas import RegisterRequest, LoginRequest, AuthResponse, TokenResponse, UserResponse
from backend.app.repositories.user import user_repo
from backend.app.repositories.organization import organization_repo
from backend.app.core.security import get_password_hash, verify_password, create_access_token, create_refresh_token, decode_token
from backend.app.models.enums import UserRole

class AuthenticationService:
    async def register(self, db: AsyncSession, req: RegisterRequest) -> AuthResponse:
        existing_user = await user_repo.get_by_email(db, req.email)
        if existing_user:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
        
        org = await organization_repo.get_by_name(db, req.organization_name)
        if not org:
            org = organization_repo.create(db, {"name": req.organization_name})
            await db.flush() # ensure org.id is generated for the transaction

        user_data = {
            "organization_id": org.id,
            "email": req.email,
            "hashed_password": get_password_hash(req.password),
            "role": UserRole.ADMIN,
            "first_name": req.first_name,
            "last_name": req.last_name,
            "is_active": True
        }
        
        user = user_repo.create(db, user_data)
        await db.commit()
        await db.refresh(user)

        return AuthResponse(
            user=UserResponse.model_validate(user),
            tokens=TokenResponse(
                access_token=create_access_token(str(user.id), str(user.organization_id), user.role.value),
                refresh_token=create_refresh_token(str(user.id), str(user.organization_id), user.role.value)
            )
        )

    async def login(self, db: AsyncSession, req: LoginRequest) -> AuthResponse:
        user = await user_repo.get_by_email(db, req.email)
        if not user or not verify_password(req.password, user.hashed_password):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
        if not user.is_active:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Inactive account")
            
        return AuthResponse(
            user=UserResponse.model_validate(user),
            tokens=TokenResponse(
                access_token=create_access_token(str(user.id), str(user.organization_id), user.role.value),
                refresh_token=create_refresh_token(str(user.id), str(user.organization_id), user.role.value)
            )
        )

    async def refresh(self, db: AsyncSession, refresh_token: str) -> TokenResponse:
        try:
            payload = decode_token(refresh_token)
            if payload.get("token_type") != "refresh":
                raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type")
                
            user_id = payload.get("sub")
            if not user_id:
                raise ValueError()
        except ValueError:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")

        user = await user_repo.get(db, uuid.UUID(user_id))
        if not user or not user.is_active:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive")

        return TokenResponse(
            access_token=create_access_token(str(user.id), str(user.organization_id), user.role.value),
            refresh_token=create_refresh_token(str(user.id), str(user.organization_id), user.role.value)
        )

auth_service = AuthenticationService()
