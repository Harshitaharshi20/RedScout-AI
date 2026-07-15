from datetime import datetime, timedelta, timezone
from typing import Any, Dict
from jose import jwt, JWTError
import bcrypt
from backend.app.core.settings import settings

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')


def create_token(subject: str, payload: Dict[str, Any], expires_delta: timedelta) -> str:
    to_encode = payload.copy()
    expire = datetime.now(timezone.utc) + expires_delta
    to_encode.update({"exp": expire, "sub": str(subject)})
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
    return encoded_jwt

def create_access_token(user_id: str, organization_id: str, role: str) -> str:
    expires_delta = timedelta(minutes=settings.JWT_EXPIRE_MINUTES)
    payload = {
        "organization_id": str(organization_id),
        "role": role,
        "token_type": "access"
    }
    return create_token(user_id, payload, expires_delta)

def create_refresh_token(user_id: str, organization_id: str, role: str) -> str:
    expires_delta = timedelta(days=7) # Refresh tokens typically live longer
    payload = {
        "organization_id": str(organization_id),
        "role": role,
        "token_type": "refresh"
    }
    return create_token(user_id, payload, expires_delta)

def decode_token(token: str) -> Dict[str, Any]:
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        return payload
    except JWTError:
        raise ValueError("Invalid or expired token")
