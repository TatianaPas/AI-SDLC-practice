from fastapi import APIRouter, Depends
from sqlalchemy import select

from .auth import AuthenticatedUser, require_auth
from .database import contacts, deals, get_engine, organizations

router = APIRouter(
    prefix="/api",
    dependencies=[Depends(require_auth)],
)


@router.get("/search")
def global_search(
    q: str = "",
    user: AuthenticatedUser = Depends(require_auth),
):
    del user
    if not q.strip():
        return []
    pattern = f"%{q.strip()}%"
    result = []
    engine = get_engine()
    with engine.connect() as conn:
        for record_type, table in (
            ("organization", organizations),
            ("contact", contacts),
            ("deal", deals),
        ):
            rows = conn.execute(
                select(table.c.id, table.c.name)
                .where(table.c.name.ilike(pattern))
                .order_by(table.c.name)
            )
            result.extend(
                {"type": record_type, "id": row.id, "name": row.name} for row in rows
            )
    return result
