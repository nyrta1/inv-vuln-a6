import hashlib
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.metrics import failed_login_counter
from app.core.security import create_token, get_password_hash, verify_password
from app.models.entities import RefreshToken, Role, RoleName, User
from app.schemas.auth import LoginRequest, RegisterRequest, TokenPair


async def register_user(session: AsyncSession, payload: RegisterRequest) -> User:
    role = await session.scalar(select(Role).where(Role.name == RoleName(payload.role)))
    if role is None:
        raise HTTPException(status_code=400, detail="Role does not exist")
    existing = await session.scalar(select(User).where(User.email == payload.email, User.deleted_at.is_(None)))
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(email=payload.email, password_hash=get_password_hash(payload.password), role_id=role.id)
    session.add(user)
    await session.flush()
    return user


async def login_user(session: AsyncSession, payload: LoginRequest) -> TokenPair:
    settings = get_settings()
    user = await session.scalar(select(User).where(User.email == payload.email, User.deleted_at.is_(None)))
    if user is None:
        failed_login_counter.inc()
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    if user.locked_until and user.locked_until > datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_423_LOCKED, detail="Account temporarily locked")
    if not verify_password(payload.password, user.password_hash):
        failed_login_counter.inc()
        user.failed_login_attempts += 1
        if user.failed_login_attempts >= settings.failed_login_limit:
            user.locked_until = datetime.now(timezone.utc) + timedelta(minutes=settings.account_lock_minutes)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    user.failed_login_attempts = 0
    user.locked_until = None

    access = create_token(user.id, user.role.name.value, settings.access_token_expire_minutes, "access")
    refresh = create_token(user.id, user.role.name.value, settings.refresh_token_expire_minutes, "refresh")
    session.add(RefreshToken(user_id=user.id, token_hash=hashlib.sha256(refresh.encode()).hexdigest()))
    return TokenPair(access_token=access, refresh_token=refresh)
