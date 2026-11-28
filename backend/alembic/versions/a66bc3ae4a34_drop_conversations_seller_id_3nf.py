"""drop conversations.seller_id (3NF)

Vânzătorul se deduce din listings.user_id; coloana era o dependență tranzitivă.

Revision ID: a66bc3ae4a34
Revises: 5fcfa8057d89
Create Date: 2026-10-22 11:36:47.210160+00:00
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'a66bc3ae4a34'
down_revision: Union[str, None] = '5fcfa8057d89'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.drop_index(op.f('ix_conversations_seller_id'), table_name='conversations')
    op.drop_constraint(op.f('conversations_seller_id_fkey'), 'conversations', type_='foreignkey')
    op.drop_column('conversations', 'seller_id')


def downgrade() -> None:
    op.add_column('conversations', sa.Column('seller_id', sa.INTEGER(), autoincrement=False, nullable=True))
    op.execute(
        "UPDATE conversations SET seller_id = listings.user_id "
        "FROM listings WHERE listings.id = conversations.listing_id"
    )
    op.alter_column('conversations', 'seller_id', nullable=False)
    op.create_foreign_key(op.f('conversations_seller_id_fkey'), 'conversations', 'users', ['seller_id'], ['id'], ondelete='CASCADE')
    op.create_index(op.f('ix_conversations_seller_id'), 'conversations', ['seller_id'], unique=False)
