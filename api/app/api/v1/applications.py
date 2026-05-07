from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, require_roles
from app.db.session import get_db_session
from app.models.entities import Application, ApplicationStatus, RoleName, Student, User
from app.schemas.application import ApplicationCreate, ApplicationReview
from app.services.audit import write_audit_log

router = APIRouter(prefix="/applications", tags=["applications"])


@router.post("", response_model=dict, dependencies=[Depends(require_roles(RoleName.student))])
async def create_application(
    payload: ApplicationCreate,
    user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> dict:
    application = Application(user_id=user.id, faculty=payload.faculty, group_name=payload.group_name)
    session.add(application)
    await write_audit_log(session, "application_submitted", user.id, {"faculty": payload.faculty})
    await session.commit()
    return {"id": str(application.id), "status": application.status.value}


@router.get("", dependencies=[Depends(require_roles(RoleName.dean_admin))])
async def list_applications(
    status: ApplicationStatus | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    session: AsyncSession = Depends(get_db_session),
) -> list[dict]:
    query = select(Application).where(Application.deleted_at.is_(None))
    if status:
        query = query.where(Application.status == status)
    rows = (await session.scalars(query.limit(limit).offset(offset))).all()
    return [{"id": str(r.id), "status": r.status.value, "faculty": r.faculty} for r in rows]


@router.post("/{application_id}/review", dependencies=[Depends(require_roles(RoleName.dean_admin))])
async def review_application(
    application_id: str, payload: ApplicationReview, user: User = Depends(get_current_user), session: AsyncSession = Depends(get_db_session)
) -> dict:
    application = await session.scalar(select(Application).where(Application.id == application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    new_status = ApplicationStatus(payload.status)
    application.status = new_status
    if new_status == ApplicationStatus.approved:
        exists = await session.scalar(select(Student).where(Student.user_id == application.user_id))
        if not exists:
            session.add(Student(user_id=application.user_id, faculty=application.faculty, group_name=application.group_name))
    await write_audit_log(
        session,
        "application_reviewed",
        user.id,
        {"status": new_status.value},
        target_type="application",
        target_id=str(application.id),
    )
    await session.commit()
    return {"id": str(application.id), "status": application.status.value}
