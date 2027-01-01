from sqlalchemy import inspect, text

from .database import get_engine

ATTRIBUTION_COLUMNS = (
    "added_by_id",
    "added_by_name",
    "last_changed_by_id",
    "last_changed_by_name",
)


def run_startup_migrations() -> None:
    engine = get_engine()
    inspector = inspect(engine)
    with engine.begin() as conn:
        for table_name in ("organizations", "contacts", "deals", "activities"):
            existing = {column["name"] for column in inspector.get_columns(table_name)}
            for column_name in ATTRIBUTION_COLUMNS:
                if column_name not in existing:
                    conn.execute(
                        text(
                            f'ALTER TABLE "{table_name}" '
                            f'ADD COLUMN "{column_name}" VARCHAR(255)'
                        )
                    )
