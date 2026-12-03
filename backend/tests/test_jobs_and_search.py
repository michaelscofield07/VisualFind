import uuid
import pytest

from app.models.detected_object import DetectedObject
from app.models.image import Image
from app.models.image_attribute import ImageAttribute
from app.models.image_embedding import ImageEmbedding
from app.models.processing_job import ProcessingJob
from app.models.workspace import Workspace


def test_job_polling_lifecycle(client, db_session):
    ws = Workspace(name="Poll WS", description="")
    db_session.add(ws)
    db_session.commit()

    img = Image(
        workspace_id=ws.id,
        filename="a.jpg",
        storage_key="k",
        sha256="abc",
        status="pending",
    )
    db_session.add(img)
    db_session.commit()

    # Before ProcessingJob row exists -> 404
    r_404 = client.get(f"/api/v1/jobs/{img.id}")
    assert r_404.status_code == 404

    job = ProcessingJob(image_id=img.id, status="processing")
    db_session.add(job)
    db_session.commit()

    r_proc = client.get(f"/api/v1/jobs/{img.id}")
    assert r_proc.status_code == 200
    assert r_proc.json()["status"] == "processing"

    job.status = "completed"
    db_session.commit()

    r_done = client.get(f"/api/v1/jobs/{img.id}")
    assert r_done.status_code == 200
    assert r_done.json()["status"] == "completed"


def test_search_objects_quality_and_spatial(client, db_session):
    ws = Workspace(name="Search WS", description="")
    db_session.add(ws)
    db_session.commit()

    img_bus = Image(
        workspace_id=ws.id, filename="bus.jpg", storage_key="k1", sha256="s1",
        width=800, height=600, status="completed",
    )
    img_blur = Image(
        workspace_id=ws.id, filename="blur.jpg", storage_key="k2", sha256="s2",
        width=800, height=600, status="completed",
    )
    db_session.add_all([img_bus, img_blur])
    db_session.commit()

    db_session.add_all([
        DetectedObject(image_id=img_bus.id, class_name="person", confidence=0.9, x_min=10, y_min=100, x_max=110, y_max=300, model_version="yolov8s"),
        DetectedObject(image_id=img_bus.id, class_name="bus", confidence=0.95, x_min=200, y_min=100, x_max=700, y_max=500, model_version="yolov8s"),
        DetectedObject(image_id=img_blur.id, class_name="person", confidence=0.85, x_min=10, y_min=10, x_max=50, y_max=50, model_version="yolov8s"),
        ImageAttribute(image_id=img_bus.id, dominant_color="#777777", brightness=120.0, blur_score=500.0, model_version="v1"),
        ImageAttribute(image_id=img_blur.id, dominant_color="#111111", brightness=30.0, blur_score=5.0, model_version="v1"),
    ])
    db_session.commit()

    # Objects search
    r_obj = client.post("/api/v1/search/objects", json={"workspace_id": str(ws.id), "object_classes": ["person", "bus"]})
    assert r_obj.status_code == 200
    assert [i["filename"] for i in r_obj.json()] == ["bus.jpg"]

    # Quality search
    r_qual = client.post("/api/v1/search/quality", json={"workspace_id": str(ws.id), "max_blur_score": 50.0})
    assert r_qual.status_code == 200
    assert [i["filename"] for i in r_qual.json()] == ["blur.jpg"]

    # Spatial search (person left_of bus)
    r_sp = client.post(
        "/api/v1/search/spatial",
        json={"workspace_id": str(ws.id), "spatial_relation": {"object_a": "person", "relation": "left_of", "object_b": "bus"}},
    )
    assert r_sp.status_code == 200
    assert [i["filename"] for i in r_sp.json()] == ["bus.jpg"]


@pytest.mark.slow
def test_search_text_real_clip(client, db_session):
    from app.ai.embeddings import embed_text

    ws = Workspace(name="CLIP WS", description="")
    db_session.add(ws)
    db_session.commit()

    img1 = Image(workspace_id=ws.id, filename="bus.jpg", storage_key="k1", sha256="s1", status="completed")
    img2 = Image(workspace_id=ws.id, filename="cat.jpg", storage_key="k2", sha256="s2", status="completed")
    db_session.add_all([img1, img2])
    db_session.commit()

    db_session.add_all([
        ImageEmbedding(image_id=img1.id, embedding=embed_text("a photo of a yellow bus"), model_version="clip"),
        ImageEmbedding(image_id=img2.id, embedding=embed_text("a photo of a sleeping cat"), model_version="clip"),
    ])
    db_session.commit()

    r_txt = client.post("/api/v1/search/text", json={"workspace_id": str(ws.id), "query": "a bus"})
    assert r_txt.status_code == 200
    assert r_txt.json()[0]["filename"] == "bus.jpg"
