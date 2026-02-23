
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

# Sample contact for testing
sample_contact = {
    "first_name": "John",
    "last_name": "Doe",
    "emails": ["john@example.com", "doe@example.com"]
}

# Fixture to create a contact and return its id
@pytest.fixture(scope="module")
def created_contact_id():
    response = client.post("/contacts", json=sample_contact)
    assert response.status_code == 201
    data = response.json()
    return data["id"]

# Debug test to print all routes
def test_print_routes():
    print("\nRegistered routes:")
    for route in app.routes:
        print(route.path, [method for method in getattr(route, 'methods', [])])


def test_create_contact():
    response = client.post("/contacts", json=sample_contact)
    assert response.status_code == 201
    data = response.json()
    assert data["first_name"] == sample_contact["first_name"]
    assert data["last_name"] == sample_contact["last_name"]
    assert sorted([{"email": e["email"]} for e in data["emails"]], key=lambda x: x["email"]) == sorted([{"email": e} for e in sample_contact["emails"]], key=lambda x: x["email"])
    assert "id" in data


def test_get_contacts(created_contact_id):
    response = client.get("/contacts")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert any(
        c["first_name"] == sample_contact["first_name"] and
        c["last_name"] == sample_contact["last_name"] and
        sorted([{"email": e["email"]} for e in c["emails"]], key=lambda x: x["email"]) == sorted([{"email": e} for e in sample_contact["emails"]], key=lambda x: x["email"])
        for c in data
    )


def test_get_contact_by_id(created_contact_id):
    response = client.get(f"/contacts/{created_contact_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["first_name"] == sample_contact["first_name"]
    assert data["last_name"] == sample_contact["last_name"]
    assert sorted([{"email": e["email"]} for e in data["emails"]], key=lambda x: x["email"]) == sorted([{"email": e} for e in sample_contact["emails"]], key=lambda x: x["email"])


def test_update_contact(created_contact_id):
    updated = {"first_name": "Jane", "last_name": "Doe", "emails": ["jane@example.com"]}
    response = client.put(f"/contacts/{created_contact_id}", json=updated)
    assert response.status_code == 200
    data = response.json()
    assert data["first_name"] == updated["first_name"]
    assert data["last_name"] == updated["last_name"]
    assert [{"email": e["email"]} for e in data["emails"]] == [{"email": e} for e in updated["emails"]]


def test_delete_contact(created_contact_id):
    response = client.delete(f"/contacts/{created_contact_id}")
    assert response.status_code == 204
    # Confirm deletion
    response = client.get(f"/contacts/{created_contact_id}")
    assert response.status_code == 404
