from datetime import date
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_home_endpoint():
    response = client.get("/")
    assert response.status_code == 200


def test_get_transactions():
    response = client.get("/api/transactions")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_budgets():
    today = date.today()
    response = client.get(
        "/api/budgets",
        params={"month": today.month, "year": today.year}
    )
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_summary():
    response = client.get("/api/summary")
    assert response.status_code == 200
    data = response.json()
    assert "total_income" in data
    assert "total_expenses" in data
    assert "balance" in data
