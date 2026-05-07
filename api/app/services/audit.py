import json
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import AuditLog


async def write_audit_log(
    session: AsyncSession,
    event_type: str,
    actor_user_id: UUID | None,
    details: dict,
    target_type: str | None = None,
    target_id: str | None = None,
    ip_address: str | None = None,
) -> None:
    payload = {k: v for k, v in details.items() if k not in {"password", "token"}}
    log = AuditLog(
        event_type=event_type,
        actor_user_id=actor_user_id,
        target_type=target_type,
        target_id=target_id,
        details=json.dumps(payload),
        ip_address=ip_address,
    )
    session.add(log)
