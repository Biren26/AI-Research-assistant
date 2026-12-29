"""add users and research ownership

Revision ID: a1c4e7d90b32
Revises: 612fc61f1fd1
Create Date: 2026-12-29 09:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'a1c4e7d90b32'
down_revision: Union[str, Sequence[str], None] = '612fc61f1fd1'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'users',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('email', sa.String(length=320), nullable=False),
        sa.Column('full_name', sa.String(length=100), nullable=False),
        sa.Column('password_hash', sa.String(length=255), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_users_email'), 'users', ['email'], unique=True)

    # Nullable on purpose: existing records keep no owner instead of being
    # assigned to an arbitrary user.
    op.add_column('research', sa.Column('user_id', sa.Uuid(), nullable=True))
    op.create_index(op.f('ix_research_user_id'), 'research', ['user_id'], unique=False)
    op.create_foreign_key(
        'fk_research_user_id_users',
        'research',
        'users',
        ['user_id'],
        ['id'],
        ondelete='CASCADE',
    )


def downgrade() -> None:
    op.drop_constraint('fk_research_user_id_users', 'research', type_='foreignkey')
    op.drop_index(op.f('ix_research_user_id'), table_name='research')
    op.drop_column('research', 'user_id')
    op.drop_index(op.f('ix_users_email'), table_name='users')
    op.drop_table('users')
