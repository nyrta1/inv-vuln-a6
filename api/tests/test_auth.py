from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200


def test_register_validation_fail() -> None:
    response = client.post(
        "/api/v1/auth/register",
        json={"email": "student@example.com", "password": "weak", "role": "student"},
    )
    assert response.status_code == 422
