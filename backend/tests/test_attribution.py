def test_create_update_and_activity_attribution(client):
    org = client.post("/api/organizations", json={"name": "Attribution Co"}).json()
    assert org["added_by_name"] == "Test User"

    updated = client.patch(
        f"/api/organizations/{org['id']}",
        json={
            "name": "Attribution Co Updated",
            "added_by_name": "Spoofed",
        },
    )
    assert updated.status_code == 200
    assert updated.json()["added_by_name"] == "Test User"
    assert updated.json()["last_changed_by_name"] == "Test User"

    activity = client.post(
        "/api/activities",
        json={
            "type": "Note",
            "contact_id": None,
            "deal_id": None,
            "description": "Invalid",
            "happened_at": "2026-12-20T12:00:00Z",
        },
    )
    assert activity.status_code == 422
