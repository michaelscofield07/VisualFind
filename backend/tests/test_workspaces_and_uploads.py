import pytest

from app.core.config import MAX_UPLOAD_BYTES
from app.storage import local_storage
from tests.conftest import make_jpeg_bytes


def test_workspace_create_and_list(client):
    r_create = client.post(
        "/api/v1/workspaces/",
        json={"name": "Test Workspace", "description": "Pytest CRUD"},
    )
    assert r_create.status_code == 200
    ws = r_create.json()
    assert ws["name"] == "Test Workspace"

    r_list = client.get("/api/v1/workspaces/")
    assert r_list.status_code == 200
    names = [w["name"] for w in r_list.json()]
    assert "Test Workspace" in names


def test_image_upload_valid_and_listing(client):
    ws = client.post("/api/v1/workspaces/", json={"name": "Upload WS", "description": ""}).json()
    img_bytes = make_jpeg_bytes()

    r_up = client.post(
        f"/api/v1/workspaces/{ws['id']}/images",
        files={"file": ("sample.jpg", img_bytes, "image/jpeg")},
    )
    assert r_up.status_code == 200
    data = r_up.json()
    assert data["filename"] == "sample.jpg"
    assert data["width"] == 64
    assert data["height"] == 48
    assert data["format"] == "JPEG"
    assert data["status"] == "pending"

    r_list = client.get(f"/api/v1/workspaces/{ws['id']}/images")
    assert r_list.status_code == 200
    assert len(r_list.json()) == 1
    assert r_list.json()[0]["id"] == data["id"]


def test_upload_rejects_oversized_file(client):
    ws = client.post("/api/v1/workspaces/", json={"name": "Limit WS", "description": ""}).json()
    oversized = b"x" * (MAX_UPLOAD_BYTES + 1)

    r_up = client.post(
        f"/api/v1/workspaces/{ws['id']}/images",
        files={"file": ("huge.jpg", oversized, "image/jpeg")},
    )
    assert r_up.status_code == 413


def test_upload_rejects_non_image_content(client):
    ws = client.post("/api/v1/workspaces/", json={"name": "Bad Type WS", "description": ""}).json()
    r_up = client.post(
        f"/api/v1/workspaces/{ws['id']}/images",
        files={"file": ("fake.jpg", b"not actually a jpeg", "image/jpeg")},
    )
    assert r_up.status_code == 400
    assert "Invalid" in r_up.json()["detail"]


def test_path_traversal_blocked_in_storage_and_endpoints(client, storage_dir):
    with pytest.raises(ValueError, match="path traversal"):
        local_storage.get_path("../../.env")

    with pytest.raises(ValueError, match="path traversal"):
        local_storage.get_path("..\\..\\app\\main.py")

    # Malicious upload filename gets stripped to basename safely inside storage_dir
    ws = client.post("/api/v1/workspaces/", json={"name": "Traversal WS", "description": ""}).json()
    r_up = client.post(
        f"/api/v1/workspaces/{ws['id']}/images",
        files={"file": ("../../evil.jpg", make_jpeg_bytes(), "image/jpeg")},
    )
    assert r_up.status_code == 200
    assert r_up.json()["filename"] == "evil.jpg"

    # Path traversal in URL path is rejected
    r_file = client.get("/api/v1/images/../../.env/file")
    assert r_file.status_code in (404, 422)

    r_dl = client.get("/api/v1/exports/../../.env/download")
    assert r_dl.status_code in (404, 422)
