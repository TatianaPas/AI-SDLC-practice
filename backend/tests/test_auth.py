from fastapi.testclient import TestClient

from backend.app.main import app


def test_missing_and_invalid_auth_are_refused(client):
    anonymous = TestClient(app)
    assert anonymous.get("/").status_code != 401
    assert anonymous.get("/api/health").status_code == 401
    assert anonymous.get("/api/organizations").status_code == 401
    invalid = TestClient(
        app,
        headers={"Authorization": "Bearer invalid-token"},
    )
    assert invalid.get("/api/health").status_code == 401


def test_valid_test_token_derives_user(client):
    org = client.post("/api/organizations", json={"name": "Auth Co"})
    assert org.status_code == 201
    assert org.json()["added_by_id"] == "test-user"
    assert org.json()["added_by_name"] == "Test User"
