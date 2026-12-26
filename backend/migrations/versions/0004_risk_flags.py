"""fraud checks for human review

Revision ID: 0004
Revises: 0003
Create Date: 2026-12-27
"""
import sqlalchemy as sa
from alembic import op

import app.models

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "risk_flags",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("stokvel_id", sa.Uuid(), sa.ForeignKey("stokvels.id", ondelete="CASCADE"), nullable=False),
        sa.Column("rule", sa.String(length=16), nullable=False),
        sa.Column("key", sa.String(length=120), nullable=False),
        sa.Column("status", sa.String(length=12), nullable=False),
        sa.Column("subjects", sa.JSON(), nullable=False),
        sa.Column("contributions", sa.JSON(), nullable=False),
        sa.Column("facts", sa.JSON(), nullable=False),
        sa.Column("replies", sa.JSON(), nullable=False),
        sa.Column("detected_at", app.models.UTCDateTime(), nullable=False),
        sa.Column("reviewed_by", sa.Uuid(), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("reviewed_at", app.models.UTCDateTime(), nullable=True),
        sa.Column("review_note", sa.Text(), nullable=True),
        sa.UniqueConstraint("stokvel_id", "rule", "key", name="uq_risk_flag"),
    )
    op.create_index("ix_risk_flags_stokvel_id", "risk_flags", ["stokvel_id"])
    op.create_index("ix_risk_flags_status", "risk_flags", ["status"])


def downgrade() -> None:
    op.drop_table("risk_flags")
