def test_create_and_list_customers(client, auth_headers):
    create_response = client.post(
        "/api/customers",
        headers=auth_headers,
        json={
            "name": "Jane Doe",
            "email": "jane.doe@example.com",
            "phone": "555-123-4567",
            "city": "Boston",
            "region": "East",
            "status": "ACTIVE",
        },
    )
    assert create_response.status_code == 201
    customer = create_response.json()
    assert customer["name"] == "Jane Doe"
    customer_id = customer["id"]

    list_response = client.get("/api/customers", headers=auth_headers)
    assert list_response.status_code == 200
    assert len(list_response.json()) >= 1

    detail_response = client.get(f"/api/customers/{customer_id}", headers=auth_headers)
    assert detail_response.status_code == 200
    assert detail_response.json()["email"] == "jane.doe@example.com"

    update_response = client.put(
        f"/api/customers/{customer_id}",
        headers=auth_headers,
        json={"city": "Cambridge"},
    )
    assert update_response.status_code == 200
    assert update_response.json()["city"] == "Cambridge"

    note_response = client.post(
        f"/api/customers/{customer_id}/notes",
        headers=auth_headers,
        json={"content": "Initial contact made."},
    )
    assert note_response.status_code == 201


def test_search_customers(client, auth_headers):
    client.post(
        "/api/customers",
        headers=auth_headers,
        json={"name": "Searchable Customer", "email": "search@example.com", "region": "West"},
    )
    response = client.get("/api/customers?search=Searchable", headers=auth_headers)
    assert response.status_code == 200
    assert any(c["name"] == "Searchable Customer" for c in response.json())
