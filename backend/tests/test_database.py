from backend.app.database import get_engine
from backend.app.migrations import run_startup_migrations


def test_isolated_sqlite_database_and_migration(db):
    engine = get_engine()
    assert str(engine.url).startswith("sqlite")
    run_startup_migrations()
    assert db.exists()


def test_database_url_environment(monkeypatch, tmp_path):
    path = tmp_path / "configured.db"
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{path}")
    monkeypatch.delenv("ACCOUNTABLE_DB", raising=False)
    from backend.app.database import reset_engine

    reset_engine()
    engine = get_engine()
    assert "configured.db" in str(engine.url)
