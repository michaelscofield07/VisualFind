import hashlib
import uuid

import pytest
from PIL import Image as PILImage, ImageDraw
from pydantic import ValidationError

from app.ai.duplicate_detection import find_duplicates
from app.models.detected_object import DetectedObject
from app.models.image import Image
from app.models.image_attribute import ImageAttribute
from app.models.workspace import Workspace
from app.schemas.pipeline import PipelinePlan, PipelineStep
from app.services.pipeline_executor import execute_pipeline


def test_duplicate_detection_exact_and_near(tmp_path):
    # Create an image with structured shapes so pHash is distinct from solid colors
    im = PILImage.new("RGB", (128, 128), color=(240, 240, 240))
    draw = ImageDraw.Draw(im)
    draw.rectangle([10, 10, 60, 110], fill=(200, 30, 30))
    draw.ellipse([70, 20, 115, 90], fill=(20, 90, 200))

    p1 = tmp_path / "orig.jpg"
    p2 = tmp_path / "exact.jpg"
    p3 = tmp_path / "near.jpg"
    im.save(p1, quality=95)
    p2.write_bytes(p1.read_bytes())
    im.resize((112, 112)).save(p3, quality=75)

    sha1 = hashlib.sha256(p1.read_bytes()).hexdigest()
    sha2 = hashlib.sha256(p2.read_bytes()).hexdigest()
    sha3 = hashlib.sha256(p3.read_bytes()).hexdigest()
    assert sha1 == sha2 != sha3

    id1, id2, id3 = uuid.uuid4(), uuid.uuid4(), uuid.uuid4()
    groups = find_duplicates([(id1, sha1, str(p1)), (id2, sha2, str(p2)), (id3, sha3, str(p3))])

    exact = [g for g in groups if g.match_type == "exact_sha256"]
    near = [g for g in groups if g.match_type == "near_phash"]
    assert len(exact) == 1
    assert {m.image_id for m in exact[0].members} == {id1, id2}
    assert len(near) == 1
    assert id3 in {m.image_id for m in near[0].members}


def test_pipeline_schema_rejects_unsupported_operation():
    with pytest.raises(ValidationError):
        PipelinePlan.model_validate(
            {"steps": [{"type": "resize_images", "width": 500}]}
        )

    with pytest.raises(ValidationError):
        PipelineStep.model_validate({"type": "filter_object", "unknown_field": 123})


def test_pipeline_executor_chaining(db_session):
    ws = Workspace(name="Pipe WS", description="")
    db_session.add(ws)
    db_session.commit()

    sharp_bus = Image(workspace_id=ws.id, filename="sharp_bus.jpg", storage_key="k1", sha256="s1", status="completed")
    blurry_bus = Image(workspace_id=ws.id, filename="blur_bus.jpg", storage_key="k2", sha256="s2", status="completed")
    sharp_cat = Image(workspace_id=ws.id, filename="sharp_cat.jpg", storage_key="k3", sha256="s3", status="completed")
    db_session.add_all([sharp_bus, blurry_bus, sharp_cat])
    db_session.commit()

    db_session.add_all([
        DetectedObject(image_id=sharp_bus.id, class_name="bus", confidence=0.9, x_min=0, y_min=0, x_max=10, y_max=10, model_version="v"),
        DetectedObject(image_id=blurry_bus.id, class_name="bus", confidence=0.9, x_min=0, y_min=0, x_max=10, y_max=10, model_version="v"),
        DetectedObject(image_id=sharp_cat.id, class_name="cat", confidence=0.9, x_min=0, y_min=0, x_max=10, y_max=10, model_version="v"),
        ImageAttribute(image_id=sharp_bus.id, dominant_color="#000000", brightness=100.0, blur_score=500.0, model_version="v"),
        ImageAttribute(image_id=blurry_bus.id, dominant_color="#000000", brightness=100.0, blur_score=10.0, model_version="v"),
        ImageAttribute(image_id=sharp_cat.id, dominant_color="#000000", brightness=100.0, blur_score=500.0, model_version="v"),
    ])
    db_session.commit()

    steps = [
        PipelineStep(type="filter_object", object_classes=["bus"]),
        PipelineStep(type="filter_quality", quality_filter={"min_blur_score": 100.0}),
    ]
    final_imgs, step_res = execute_pipeline(db_session, ws.id, steps)
    assert [i.filename for i in final_imgs] == ["sharp_bus.jpg"]
    assert step_res[0].input_count == 3 and step_res[0].output_count == 2
    assert step_res[1].input_count == 2 and step_res[1].output_count == 1
