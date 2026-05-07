from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, require_roles
from app.db.session import get_db_session
from app.models.entities import Grade, RoleName, Student, Teacher, User
from app.schemas.grade import GradeCreate, GradeUpdate
from app.services.audit import write_audit_log

router = APIRouter(prefix="/grades", tags=["grades"])


@router.post("", dependencies=[Depends(require_roles(RoleName.teacher))], response_model=dict)
async def assign_grade(
    payload: GradeCreate, user: User = Depends(get_current_user), session: AsyncSession = Depends(get_db_session)
) -> dict:
    teacher = await session.scalar(select(Teacher).where(Teacher.user_id == user.id))
    student = await session.scalar(select(Student).where(Student.id == payload.student_id))
    if not teacher or not student:
        raise HTTPException(status_code=404, detail="Teacher or student not found")
    grade = Grade(
        student_id=student.id, course_id=payload.course_id, teacher_id=teacher.id, value=payload.value, comment=payload.comment
    )
    session.add(grade)
    await write_audit_log(
        session, "grade_assigned", user.id, {"value": payload.value}, target_type="grade", target_id=str(grade.id)
    )
    await session.commit()
    return {"id": str(grade.id), "value": grade.value}


@router.patch("/{grade_id}", dependencies=[Depends(require_roles(RoleName.teacher))])
async def update_grade(
    grade_id: str, payload: GradeUpdate, user: User = Depends(get_current_user), session: AsyncSession = Depends(get_db_session)
) -> dict:
    teacher = await session.scalar(select(Teacher).where(Teacher.user_id == user.id))
    grade = await session.scalar(select(Grade).where(Grade.id == grade_id, Grade.deleted_at.is_(None)))
    if not teacher or not grade:
        raise HTTPException(status_code=404, detail="Grade not found")
    if grade.teacher_id != teacher.id:
        raise HTTPException(status_code=403, detail="Cannot edit another teacher grades")
    grade.value = payload.value
    grade.comment = payload.comment
    await write_audit_log(
        session, "grade_updated", user.id, {"value": payload.value}, target_type="grade", target_id=str(grade.id)
    )
    await session.commit()
    return {"id": str(grade.id), "value": grade.value}


@router.get("/mine", dependencies=[Depends(require_roles(RoleName.student))])
async def my_grades(user: User = Depends(get_current_user), session: AsyncSession = Depends(get_db_session)) -> list[dict]:
    student = await session.scalar(select(Student).where(Student.user_id == user.id))
    if not student:
        return []
    grades = (await session.scalars(select(Grade).where(Grade.student_id == student.id, Grade.deleted_at.is_(None)))).all()
    return [{"id": str(g.id), "value": g.value, "course_id": str(g.course_id)} for g in grades]


@router.get("", dependencies=[Depends(require_roles(RoleName.dean_admin))])
async def all_grades(session: AsyncSession = Depends(get_db_session)) -> list[dict]:
    grades = (await session.scalars(select(Grade).where(Grade.deleted_at.is_(None)))).all()
    return [{"id": str(g.id), "value": g.value, "student_id": str(g.student_id)} for g in grades]
