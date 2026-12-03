import logging

from app.core.database import SessionLocal
from app.models.detected_object import DetectedObject
from app.models.image import Image
from app.models.image_attribute import ImageAttribute
from app.models.image_embedding import ImageEmbedding
from app.models.processing_job import ProcessingJob
from app.storage.local_storage import get_path

logger = logging.getLogger(__name__)


def run_analysis(image_id) -> None:
    """Analyze one uploaded image: object detection + CLIP embedding.

    This runs from FastAPI BackgroundTasks, i.e. after the upload request has
    already returned, so it must open (and close) its own database session.
    """
    # Imported lazily so the API can boot without loading PyTorch models.
    from app.ai.object_detection import MODEL_VERSION as DETECTION_MODEL_VERSION, detect
    from app.ai.embeddings import MODEL_VERSION as EMBEDDING_MODEL_VERSION, embed_image
    from app.ai.image_quality import (
        MODEL_VERSION as QUALITY_MODEL_VERSION,
        compute_blur_score,
        compute_brightness,
        compute_dominant_color,
    )

    db = SessionLocal()
    job_id = None
    try:
        image = db.get(Image, image_id)
        if image is None:
            logger.error("run_analysis: image %s not found", image_id)
            return

        job = ProcessingJob(image_id=image_id, status="processing")
        db.add(job)
        image.status = "processing"
        db.commit()
        db.refresh(job)
        job_id = job.id

        image_path = get_path(image.storage_key)

        detections = detect(image_path)
        for detection in detections:
            db.add(
                DetectedObject(
                    image_id=image_id,
                    model_version=DETECTION_MODEL_VERSION,
                    **detection,
                )
            )

        embedding = embed_image(image_path)
        db.add(
            ImageEmbedding(
                image_id=image_id,
                embedding=embedding,
                model_version=EMBEDDING_MODEL_VERSION,
            )
        )

        blur_score = compute_blur_score(image_path)
        brightness = compute_brightness(image_path)
        dominant_color = compute_dominant_color(image_path)
        db.add(
            ImageAttribute(
                image_id=image_id,
                dominant_color=dominant_color,
                brightness=brightness,
                blur_score=blur_score,
                model_version=QUALITY_MODEL_VERSION,
            )
        )

        image.status = "completed"
        job.status = "completed"
        db.commit()
        logger.info(
            "run_analysis: image %s completed (%d objects, %d-dim embedding)",
            image_id,
            len(detections),
            len(embedding),
        )
    except Exception as exc:  # noqa: BLE001 - background task must never crash the worker
        logger.exception("run_analysis: image %s failed", image_id)
        db.rollback()
        try:
            image = db.get(Image, image_id)
            if image is not None:
                image.status = "failed"

            job = db.get(ProcessingJob, job_id) if job_id is not None else None
            if job is None:
                job = (
                    db.query(ProcessingJob)
                    .filter(ProcessingJob.image_id == image_id)
                    .order_by(ProcessingJob.created_at.desc())
                    .first()
                )
            if job is not None:
                job.status = "failed"
                job.error_message = str(exc)

            db.commit()
        except Exception:  # noqa: BLE001
            db.rollback()
            logger.exception("run_analysis: could not record failure for image %s", image_id)
    finally:
        db.close()
