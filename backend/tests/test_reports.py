def test_dashboard_endpoint(client, auth_headers):
    response = client.get("/api/reports/dashboard", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "stats" in data
    assert "total_customers" in data["stats"]
    assert "recent_activity" in data


def test_reports_endpoint(client, auth_headers):
    client.post(
        "/api/customers",
        headers=auth_headers,
        json={"name": "Report Customer", "email": "report@example.com", "region": "North"},
    )
    client.post(
        "/api/leads",
        headers=auth_headers,
        json={"name": "Report Lead", "email": "lead@prospect.com", "stage": "NEW"},
    )

    response = client.get("/api/reports", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "customers_by_region" in data
    assert "leads_by_stage" in data
    assert "tasks_by_status" in data
    assert "service_requests_by_status" in data
    assert "monthly_activity" in data


def test_lead_create_and_update(client, auth_headers):
    create_response = client.post(
        "/api/leads",
        headers=auth_headers,
        json={
            "name": "Lead Test",
            "email": "leadtest@prospect.com",
            "source": "Website",
            "stage": "NEW",
        },
    )
    assert create_response.status_code == 201
    lead_id = create_response.json()["id"]

    update_response = client.put(
        f"/api/leads/{lead_id}",
        headers=auth_headers,
        json={"stage": "QUALIFIED"},
    )
    assert update_response.status_code == 200
    assert update_response.json()["stage"] == "QUALIFIED"
