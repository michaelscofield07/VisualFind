import hashlib
import io
import os
import zipfile
from datetime import datetime, timedelta

from app.models.export_job import ExportJob
from app.models.image import Image
from app.models.workspace import Workspace
from app.services.export_service import build_export_zip, cleanup_old_exports
from app.storage.local_storage import save
from tests.conftest import make_jpeg_bytes


def test_export_job_create_zip_build_and_cleanup(client, db_session, storage_dir):
    ws = Workspace(name="Export WS", description="")
    db_session.add(ws)
    db_session.commit()

    raw = make_jpeg_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    key = save(io.BytesIO(raw), f"{sha}_pic.jpg")

    img = Image(workspace_id=ws.id, filename="pic.jpg", storage_key=key, sha256=sha, status="completed")
    db_session.add(img)
    db_session.commit()

    # 1. Create export job via API -> pending
    r_create = client.post(
        "/api/v1/exports",
        json={"workspace_id": str(ws.id), "export_type": "selection", "image_ids": [str(img.id)]},
    )
    assert r_create.status_code == 200
    job_id = r_create.json()["id"]
    assert r_create.json()["status"] == "pending"

    # 2. Pre-completion download -> 409 Conflict
    r_409 = client.get(f"/api/v1/exports/{job_id}/download")
    assert r_409.status_code == 409

    # 3. Build ZIP & mark completed
    job_row = db_session.get(ExportJob, job_id)
    zip_path = build_export_zip(db_session, job_row.id, [img.id])
    job_row.file_path = zip_path
    job_row.status = "completed"
    db_session.commit()

    # 4. Download & verify ZIP contents + SHA-256
    r_dl = client.get(f"/api/v1/exports/{job_id}/download")
    assert r_dl.status_code == 200
    with zipfile.ZipFile(io.BytesIO(r_dl.content)) as zf:
        assert zf.namelist() == ["pic.jpg"]
        assert hashlib.sha256(zf.read("pic.jpg")).hexdigest() == sha

    # 5. Backdate job and test cleanup_old_exports
    job_row.created_at = datetime.utcnow() - timedelta(hours=30)
    db_session.commit()

    r_clean = client.post("/api/v1/exports/cleanup")
    assert r_clean.status_code == 200
    assert r_clean.json()["cleaned_count"] == 1
    assert not os.path.exists(zip_path)
    assert client.get(f"/api/v1/exports/{job_id}/download").status_code == 404
