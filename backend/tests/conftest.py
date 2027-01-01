import pytest
from fastapi.testclient import TestClient

from backend.app.database import reset_engine
from backend.app.main import app
from backend.app.seed import reset_database


@pytest.fixture
def db(tmp_path, monkeypatch):
    database = tmp_path / "test.db"
    monkeypatch.setenv("ACCOUNTABLE_DB", str(database))
    monkeypatch.setenv("ACCOUNTABLE_TEST_AUTH", "1")
    monkeypatch.setenv("ACCOUNTABLE_TODAY", "2026-12-20")
    reset_engine(str(database))
    reset_database()
    yield database
    reset_engine(str(database))


@pytest.fixture
def client(db):
    with TestClient(
        app,
        headers={"Authorization": "Bearer test-token"},
    ) as test_client:
        yield test_client
