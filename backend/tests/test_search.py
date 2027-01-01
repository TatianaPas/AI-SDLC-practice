def test_mixed_case_partial_search_and_auth(client):
    client.post("/api/organizations", json={"name": "Apex Labs"})
    client.post(
        "/api/contacts",
        json={"name": "Morgan Ellis", "status": "Lead", "organization_id": None},
    )
    client.post(
        "/api/deals",
        json={
            "name": "Northwind Rollout",
            "organization_id": 1,
            "stage": "New",
            "value": 100,
            "probability": 10,
            "expected_close_date": "2026-12-25",
        },
    )

    response = client.get("/api/search", params={"q": "aPe"})
    assert response.status_code == 200
    names = {result["name"] for result in response.json()}
    assert "Apex Labs" in names


def test_search_refuses_missing_auth():
    from fastapi.testclient import TestClient

    from backend.app.main import app

    response = TestClient(app).get("/api/search?q=labs")
    assert response.status_code == 401
