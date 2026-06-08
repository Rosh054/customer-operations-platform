def test_register_and_login(client):
    register_response = client.post(
        "/api/auth/register",
        json={
            "email": "newuser@cop-demo.com",
            "full_name": "New User",
            "password": "password123",
            "role": "STAFF",
        },
    )
    assert register_response.status_code == 201
    data = register_response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "newuser@cop-demo.com"

    login_response = client.post(
        "/api/auth/login",
        json={"email": "newuser@cop-demo.com", "password": "password123"},
    )
    assert login_response.status_code == 200
    assert "access_token" in login_response.json()


def test_login_invalid_credentials(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "test@cop-demo.com", "password": "wrongpassword"},
    )
    assert response.status_code == 401


def test_get_me(client, auth_headers):
    response = client.get("/api/auth/me", headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["email"] == "test@cop-demo.com"
