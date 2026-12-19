from backend.app.database import get_engine
from sqlalchemy import select
from backend.app.database import deals, organizations


def test_seed_and_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}
    response = client.get("/api/organizations")
    assert response.status_code == 200
    assert 5 <= len(response.json()) <= 10


def test_create_update_stage_and_timeline(client):
    org = client.post("/api/organizations", json={"name": "Test Co", "industry": "Test"}).json()
    deal = client.post("/api/deals", json={
        "name": "Test Deal",
        "organization_id": org["id"],
        "contact_id": None,
        "stage": "New",
        "value": 1000,
        "probability": 10,
        "expected_close_date": "2026-12-25",
    }).json()
    assert deal["probability"] == 10

    moved = client.patch(f"/api/deals/{deal['id']}", json={
        "name": "Test Deal",
        "organization_id": org["id"],
        "contact_id": None,
        "stage": "Proposal",
        "value": 1000,
        "probability": 10,
        "expected_close_date": "2026-12-25",
    }).json()
    assert moved["probability"] == 50

    detail = client.get(f"/api/deals/{deal['id']}").json()
    assert len([item for item in detail["timeline"] if item["kind"] == "stage"]) == 1

    unchanged = client.patch(f"/api/deals/{deal['id']}", json={
        "name": "Test Deal",
        "organization_id": org["id"],
        "contact_id": None,
        "stage": "Proposal",
        "value": 1500,
        "probability": 64,
        "expected_close_date": "2026-12-25",
    }).json()
    assert unchanged["probability"] == 64
    detail = client.get(f"/api/deals/{deal['id']}").json()
    assert len([item for item in detail["timeline"] if item["kind"] == "stage"]) == 1


def test_contact_and_deal_relationship_validation(client):
    org1 = client.post("/api/organizations", json={"name": "Org One"}).json()
    org2 = client.post("/api/organizations", json={"name": "Org Two"}).json()
    contact = client.post("/api/contacts", json={
        "name": "Wrong Contact",
        "organization_id": org1["id"],
        "status": "Lead",
    }).json()
    response = client.post("/api/deals", json={
        "name": "Invalid Deal",
        "organization_id": org2["id"],
        "contact_id": contact["id"],
        "stage": "New",
        "value": 100,
        "probability": 10,
        "expected_close_date": "2026-12-25",
    })
    assert response.status_code == 422


def test_delete_preview_and_cascade(client):
    org = client.post("/api/organizations", json={"name": "Cascade Co"}).json()
    contact = client.post("/api/contacts", json={"name": "Cascade Person", "organization_id": org["id"], "status": "Customer"}).json()
    deal = client.post("/api/deals", json={
        "name": "Cascade Deal",
        "organization_id": org["id"],
        "contact_id": contact["id"],
        "stage": "New",
        "value": 100,
        "probability": 10,
        "expected_close_date": "2026-12-25",
    }).json()
    preview = client.get(f"/api/organizations/{org['id']}/delete-preview")
    assert preview.status_code == 200
    assert preview.json()["counts"]["contacts"] >= 1
    deleted = client.delete(f"/api/organizations/{org['id']}")
    assert deleted.status_code == 200
    assert client.get(f"/api/organizations/{org['id']}").status_code == 404
    assert client.get(f"/api/contacts/{contact['id']}").status_code == 404
    assert client.get(f"/api/deals/{deal['id']}").status_code == 404


def test_pipeline_move_and_dashboard(client):
    org = client.post("/api/organizations", json={"name": "Board Co"}).json()
    deal = client.post("/api/deals", json={
        "name": "Board Deal",
        "organization_id": org["id"],
        "stage": "New",
        "value": 200,
        "probability": 10,
        "expected_close_date": "2026-12-25",
    }).json()
    response = client.put(f"/api/pipeline/{deal['id']}", json={"stage": "Won", "position": 0})
    assert response.status_code == 200
    moved = client.get(f"/api/deals/{deal['id']}").json()
    assert moved["stage"] == "Won"
    assert moved["probability"] == 100
    dashboard = client.get("/api/dashboard").json()
    assert "monthly_revenue" in dashboard
    assert "funnel" in dashboard
