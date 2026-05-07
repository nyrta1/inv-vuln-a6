import asyncio

from sqlalchemy import select

from app.core.security import get_password_hash
from app.db.session import AsyncSessionLocal
from app.models.entities import Role, RoleName, User


async def seed() -> None:
    async with AsyncSessionLocal() as session:
        for role_name in [RoleName.student, RoleName.teacher, RoleName.dean_admin]:
            exists = await session.scalar(select(Role).where(Role.name == role_name))
            if not exists:
                session.add(Role(name=role_name))
        await session.flush()
        admin_role = await session.scalar(select(Role).where(Role.name == RoleName.dean_admin))
        admin_exists = await session.scalar(select(User).where(User.email == "dean.admin@university.local"))
        if not admin_exists and admin_role:
            session.add(
                User(
                    email="dean.admin@university.local",
                    password_hash=get_password_hash("AdminSecure123"),
                    role_id=admin_role.id,
                )
            )
        await session.commit()


if __name__ == "__main__":
    asyncio.run(seed())
