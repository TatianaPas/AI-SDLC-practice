import os
from pathlib import Path

from sqlalchemy import (
    Boolean,
    Column,
    Date,
    DateTime,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    event,
)

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_DB = ROOT / "accountable.db"

metadata = MetaData()

organizations = Table(
    "organizations",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(120), nullable=False),
    Column("website", String(500)),
    Column("industry", String(80)),
    Column("notes", Text),
    Column("added_by_id", String(255)),
    Column("added_by_name", String(255)),
    Column("last_changed_by_id", String(255)),
    Column("last_changed_by_name", String(255)),
)

contacts = Table(
    "contacts",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(120), nullable=False),
    Column("email", String(255)),
    Column("phone", String(40)),
    Column("job_title", String(120)),
    Column("organization_id", Integer),
    Column("status", String(20), nullable=False),
    Column("added_by_id", String(255)),
    Column("added_by_name", String(255)),
    Column("last_changed_by_id", String(255)),
    Column("last_changed_by_name", String(255)),
)

deals = Table(
    "deals",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(120), nullable=False),
    Column("organization_id", Integer, nullable=False),
    Column("contact_id", Integer),
    Column("stage", String(20), nullable=False),
    Column("value", Integer, nullable=False),
    Column("probability", Integer, nullable=False),
    Column("expected_close_date", Date, nullable=False),
    Column("actual_close_date", Date),
    Column("position", Integer, nullable=False, default=0),
    Column("added_by_id", String(255)),
    Column("added_by_name", String(255)),
    Column("last_changed_by_id", String(255)),
    Column("last_changed_by_name", String(255)),
)

activities = Table(
    "activities",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("type", String(20), nullable=False),
    Column("contact_id", Integer),
    Column("deal_id", Integer),
    Column("description", Text, nullable=False),
    Column("happened_at", DateTime(timezone=True), nullable=False),
    Column("follow_up_date", Date),
    Column("done", Boolean, nullable=False, default=False),
    Column("added_by_id", String(255)),
    Column("added_by_name", String(255)),
    Column("last_changed_by_id", String(255)),
    Column("last_changed_by_name", String(255)),
)

stage_history = Table(
    "stage_history",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("deal_id", Integer, nullable=False),
    Column("from_stage", String(20)),
    Column("to_stage", String(20), nullable=False),
    Column("changed_at", DateTime(timezone=True), nullable=False),
)

engine = None


def database_path() -> Path:
    configured = (
        os.getenv("DATABASE_URL")
        or os.getenv("ACCOUNTABLE_DB")
        or os.getenv("DATABASE_PATH")
    )
    return Path(configured) if configured else DEFAULT_DB


def get_engine():
    global engine
    if engine is None:
        configured_url = os.getenv("DATABASE_URL")
        if configured_url:
            url = configured_url
            if url.startswith("postgres://"):
                url = url.replace("postgres://", "postgresql+psycopg://", 1)
            elif url.startswith("postgresql://") and "+psycopg" not in url:
                url = url.replace("postgresql://", "postgresql+psycopg://", 1)
            engine = create_engine(url)
        else:
            path = database_path()
            path.parent.mkdir(parents=True, exist_ok=True)
            engine = create_engine(
                f"sqlite:///{path}",
                connect_args={"check_same_thread": False},
            )

            @event.listens_for(engine, "connect")
            def enable_foreign_keys(dbapi_connection, _):
                cursor = dbapi_connection.cursor()
                cursor.execute("PRAGMA foreign_keys=ON")
                cursor.close()

        metadata.create_all(engine)
    return engine


def reset_engine(database: str | None = None):
    global engine
    if engine is not None:
        engine.dispose()
    engine = None
    if database:
        os.environ["ACCOUNTABLE_DB"] = database
