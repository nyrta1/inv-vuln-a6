"""initial schema

Revision ID: 20260507_01
Revises:
Create Date: 2026-05-07
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "20260507_01"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "roles",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("name", sa.Enum("student", "teacher", "dean_admin", name="rolename"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_roles_name", "roles", ["name"], unique=True)

    op.create_table(
        "users",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("role_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("roles.id"), nullable=False),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true")),
        sa.Column("failed_login_attempts", sa.Integer(), server_default=sa.text("0")),
        sa.Column("locked_until", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("email", name="uq_users_email"),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=False)
    op.create_index("ix_users_role_id", "users", ["role_id"], unique=False)

    for table_sql in [
        """CREATE TABLE applications (
            id UUID PRIMARY KEY,
            user_id UUID NOT NULL REFERENCES users(id),
            faculty VARCHAR(255) NOT NULL,
            group_name VARCHAR(255) NOT NULL,
            status applicationstatus NOT NULL DEFAULT 'pending',
            created_at TIMESTAMPTZ DEFAULT now(),
            updated_at TIMESTAMPTZ DEFAULT now(),
            deleted_at TIMESTAMPTZ NULL
        )""",
        """CREATE TABLE students (
            id UUID PRIMARY KEY,
            user_id UUID UNIQUE NOT NULL REFERENCES users(id),
            faculty VARCHAR(255) NOT NULL,
            group_name VARCHAR(255) NOT NULL,
            created_at TIMESTAMPTZ DEFAULT now(),
            updated_at TIMESTAMPTZ DEFAULT now(),
            deleted_at TIMESTAMPTZ NULL
        )""",
    ]:
        op.execute("CREATE TYPE applicationstatus AS ENUM ('pending', 'approved', 'rejected')")
        break

    op.execute(
        """
        CREATE TABLE applications (
            id UUID PRIMARY KEY,
            user_id UUID NOT NULL REFERENCES users(id),
            faculty VARCHAR(255) NOT NULL,
            group_name VARCHAR(255) NOT NULL,
            status applicationstatus NOT NULL DEFAULT 'pending',
            created_at TIMESTAMPTZ DEFAULT now(),
            updated_at TIMESTAMPTZ DEFAULT now(),
            deleted_at TIMESTAMPTZ NULL
        )
        """
    )
    op.execute(
        """
        CREATE TABLE students (
            id UUID PRIMARY KEY,
            user_id UUID UNIQUE NOT NULL REFERENCES users(id),
            faculty VARCHAR(255) NOT NULL,
            group_name VARCHAR(255) NOT NULL,
            created_at TIMESTAMPTZ DEFAULT now(),
            updated_at TIMESTAMPTZ DEFAULT now(),
            deleted_at TIMESTAMPTZ NULL
        )
        """
    )
    op.execute(
        """
        CREATE TABLE teachers (
            id UUID PRIMARY KEY,
            user_id UUID UNIQUE NOT NULL REFERENCES users(id),
            department VARCHAR(255) NOT NULL,
            created_at TIMESTAMPTZ DEFAULT now(),
            updated_at TIMESTAMPTZ DEFAULT now(),
            deleted_at TIMESTAMPTZ NULL
        )
        """
    )
    op.execute(
        """
        CREATE TABLE courses (
            id UUID PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            teacher_id UUID NOT NULL REFERENCES teachers(id),
            created_at TIMESTAMPTZ DEFAULT now(),
            updated_at TIMESTAMPTZ DEFAULT now(),
            deleted_at TIMESTAMPTZ NULL
        )
        """
    )
    op.execute(
        """
        CREATE TABLE grades (
            id UUID PRIMARY KEY,
            student_id UUID NOT NULL REFERENCES students(id),
            course_id UUID NOT NULL REFERENCES courses(id),
            teacher_id UUID NOT NULL REFERENCES teachers(id),
            value INTEGER NOT NULL CHECK (value BETWEEN 0 AND 100),
            comment TEXT NULL,
            created_at TIMESTAMPTZ DEFAULT now(),
            updated_at TIMESTAMPTZ DEFAULT now(),
            deleted_at TIMESTAMPTZ NULL
        )
        """
    )
    op.execute(
        """
        CREATE TABLE audit_logs (
            id UUID PRIMARY KEY,
            actor_user_id UUID NULL REFERENCES users(id),
            event_type VARCHAR(100) NOT NULL,
            target_type VARCHAR(100) NULL,
            target_id VARCHAR(255) NULL,
            details TEXT NOT NULL,
            ip_address VARCHAR(64) NULL,
            created_at TIMESTAMPTZ DEFAULT now(),
            updated_at TIMESTAMPTZ DEFAULT now(),
            deleted_at TIMESTAMPTZ NULL
        )
        """
    )
    op.execute(
        """
        CREATE TABLE refresh_tokens (
            id UUID PRIMARY KEY,
            user_id UUID NOT NULL REFERENCES users(id),
            token_hash VARCHAR(255) NOT NULL UNIQUE,
            is_revoked BOOLEAN DEFAULT false,
            created_at TIMESTAMPTZ DEFAULT now(),
            updated_at TIMESTAMPTZ DEFAULT now(),
            deleted_at TIMESTAMPTZ NULL
        )
        """
    )


def downgrade() -> None:
    for table_name in [
        "refresh_tokens",
        "audit_logs",
        "grades",
        "courses",
        "teachers",
        "students",
        "applications",
        "users",
        "roles",
    ]:
        op.execute(f"DROP TABLE IF EXISTS {table_name} CASCADE")
    op.execute("DROP TYPE IF EXISTS applicationstatus")
    op.execute("DROP TYPE IF EXISTS rolename")
