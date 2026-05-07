from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_protected_route_requires_token() -> None:
    response = client.get("/api/v1/auth/me")
    assert response.status_code in (401, 403)
