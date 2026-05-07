import hashlib
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, status
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.db.session import get_db_session
from app.models.entities import RefreshToken, User
from app.schemas.auth import LoginRequest, RefreshRequest, RegisterRequest, TokenPair
from app.services.audit import write_audit_log
from app.services.auth import login_user, register_user

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=dict)
async def register(payload: RegisterRequest, session: AsyncSession = Depends(get_db_session)) -> dict:
    user = await register_user(session, payload)
    await write_audit_log(session, "user_registered", user.id, {"email": user.email, "role": payload.role})
    await session.commit()
    return {"id": str(user.id), "email": user.email}


@router.post("/login", response_model=TokenPair)
async def login(
    payload: LoginRequest, request: Request, session: AsyncSession = Depends(get_db_session)
) -> TokenPair:
    tokens = await login_user(session, payload)
    await write_audit_log(session, "login_success", None, {"email": payload.email}, ip_address=request.client.host)
    await session.commit()
    return tokens


@router.post("/refresh", response_model=TokenPair)
async def refresh_token(payload: RefreshRequest, session: AsyncSession = Depends(get_db_session)) -> TokenPair:
    settings = get_settings()
    try:
        decoded = jwt.decode(payload.refresh_token, settings.secret_key, algorithms=[settings.algorithm])
        if decoded.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user_id = UUID(decoded["sub"])
    except (JWTError, KeyError, ValueError) as exc:
        raise HTTPException(status_code=401, detail="Invalid token") from exc
    token_hash = hashlib.sha256(payload.refresh_token.encode()).hexdigest()
    stored = await session.scalar(
        select(RefreshToken).where(RefreshToken.token_hash == token_hash, RefreshToken.is_revoked.is_(False))
    )
    user = await session.scalar(select(User).where(User.id == user_id, User.deleted_at.is_(None)))
    if not stored or not user:
        raise HTTPException(status_code=401, detail="Token revoked or user missing")
    access = jwt.encode(
        {"sub": str(user.id), "role": user.role.name.value, "type": "access"},
        settings.secret_key,
        algorithm=settings.algorithm,
    )
    return TokenPair(access_token=access, refresh_token=payload.refresh_token)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(payload: RefreshRequest, session: AsyncSession = Depends(get_db_session)) -> None:
    token_hash = hashlib.sha256(payload.refresh_token.encode()).hexdigest()
    token = await session.scalar(select(RefreshToken).where(RefreshToken.token_hash == token_hash))
    if token:
        token.is_revoked = True
        await write_audit_log(session, "logout", token.user_id, {"refresh_token_revoked": True})
        await session.commit()


@router.get("/me", response_model=dict)
async def me(user: User = Depends(get_current_user)) -> dict:
    return {"id": str(user.id), "email": user.email, "role": user.role.name.value}
