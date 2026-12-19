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


def test_activity_relationship_validation_and_crud(client):
    org = client.post("/api/organizations", json={"name": "Activity Co"}).json()
    contact = client.post("/api/contacts", json={
        "name": "Activity Contact",
        "organization_id": org["id"],
        "status": "Lead",
    }).json()
    deal = client.post("/api/deals", json={
        "name": "Activity Deal",
        "organization_id": org["id"],
        "stage": "New",
        "value": 100,
        "probability": 10,
        "expected_close_date": "2026-12-25",
    }).json()
    activity_payload = {
        "type": "Call",
        "description": "Discussed next steps",
        "happened_at": "2026-12-19T10:00:00Z",
        "follow_up_date": "2026-12-21",
        "contact_id": contact["id"],
        "deal_id": None,
    }

    for relation in (
        {"contact_id": None, "deal_id": None},
        {"contact_id": contact["id"], "deal_id": deal["id"]},
        {"contact_id": 999999, "deal_id": None},
        {"contact_id": None, "deal_id": 999999},
    ):
        response = client.post("/api/activities", json={**activity_payload, **relation})
        assert response.status_code == 422

    created = client.post("/api/activities", json=activity_payload)
    assert created.status_code == 201
    activity = created.json()
    assert activity["done"] is False
    assert activity["contact_id"] == contact["id"]
    assert len(client.get("/api/activities", params={"contact_id": contact["id"]}).json()) == 1

    invalid_update = {**activity_payload, "contact_id": 999999}
    response = client.patch(f"/api/activities/{activity['id']}", json=invalid_update)
    assert response.status_code == 422
    unchanged = client.get("/api/activities", params={"contact_id": contact["id"]}).json()[0]
    assert unchanged["description"] == "Discussed next steps"

    updated = client.patch(f"/api/activities/{activity['id']}", json={
        **activity_payload,
        "contact_id": None,
        "deal_id": deal["id"],
        "description": "Follow-up completed",
        "done": True,
    })
    assert updated.status_code == 200
    assert updated.json()["done"] is True
    assert updated.json()["deal_id"] == deal["id"]
    assert client.get("/api/activities", params={"contact_id": contact["id"]}).json() == []
    assert len(client.get("/api/activities", params={"deal_id": deal["id"]}).json()) == 1

    deleted = client.delete(f"/api/activities/{activity['id']}")
    assert deleted.json() == {"deleted": True}
    assert client.get("/api/activities", params={"deal_id": deal["id"]}).json() == []


def test_dashboard_aggregates_deals_and_followups(client):
    before = client.get("/api/dashboard").json()
    org = client.post("/api/organizations", json={"name": "Dashboard Co"}).json()

    def create_deal(name, stage, value, probability, expected_close_date, actual_close_date=None):
        response = client.post("/api/deals", json={
            "name": name,
            "organization_id": org["id"],
            "stage": stage,
            "value": value,
            "probability": probability,
            "expected_close_date": expected_close_date,
            "actual_close_date": actual_close_date,
        })
        assert response.status_code == 201
        return response.json()

    create_deal("Won this month", "Won", 500, 100, "2026-11-30", "2026-12-19")
    create_deal("Won last month", "Won", 700, 100, "2026-11-20")
    create_deal("Overdue open", "New", 100, 25, "2026-12-19")
    create_deal("Due today", "Qualified", 200, 50, "2026-12-20")
    create_deal("Lost deal", "Lost", 300, 0, "2026-12-19")
    overdue_deal = client.get("/api/deals", params={"search": "Overdue open"}).json()[0]

    for description, follow_up_date, done in (
        ("Overdue follow-up", "2026-12-19", False),
        ("Due today follow-up", "2026-12-20", False),
        ("Future follow-up", "2026-12-21", False),
        ("Completed follow-up", "2026-12-19", True),
    ):
        response = client.post("/api/activities", json={
            "type": "Note",
            "deal_id": overdue_deal["id"],
            "description": description,
            "happened_at": "2026-12-19T10:00:00Z",
            "follow_up_date": follow_up_date,
            "done": done,
        })
        assert response.status_code == 201

    after = client.get("/api/dashboard").json()
    assert after["open_pipeline_value"] - before["open_pipeline_value"] == 300
    assert after["weighted_pipeline_value"] - before["weighted_pipeline_value"] == 125
    assert after["late_deals"] - before["late_deals"] == 1
    assert after["funnel"]["Won"] - before["funnel"]["Won"] == 1200
    assert after["funnel"]["Lost"] - before["funnel"]["Lost"] == 300

    december = after["months"].index("Dec")
    november = after["months"].index("Nov")
    assert after["monthly_revenue"][december] - before["monthly_revenue"][december] == 500
    assert after["monthly_revenue"][november] - before["monthly_revenue"][november] == 700
    assert after["monthly_won_counts"][december] - before["monthly_won_counts"][december] == 1
    assert after["monthly_won_counts"][november] - before["monthly_won_counts"][november] == 1

    followup_descriptions = {item["description"] for item in after["followups"]}
    assert {
        "Overdue follow-up",
        "Due today follow-up",
        "Future follow-up",
    } <= followup_descriptions
    assert "Completed follow-up" not in followup_descriptions
    assert "Overdue follow-up" in {item["description"] for item in after["overdue_followups"]}
    assert "Due today follow-up" in {item["description"] for item in after["upcoming_followups"]}
