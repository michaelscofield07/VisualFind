import logging
from uuid import UUID

from app.core.config import EXPORT_RETENTION_HOURS
from app.core.database import SessionLocal
from app.models.export_job import ExportJob
from app.services.export_service import build_export_zip, cleanup_old_exports

logger = logging.getLogger(__name__)


def run_export(export_job_id: UUID) -> None:
    """Build a ZIP archive in the background and update ExportJob status."""
    db = SessionLocal()
    try:
        job = db.get(ExportJob, export_job_id)
        if job is None:
            logger.error("run_export: export job %s not found", export_job_id)
            return

        job.status = "processing"
        db.commit()

        image_uuids = [UUID(str(iid)) for iid in (job.image_ids or [])]
        zip_path = build_export_zip(db, job.id, image_uuids)

        job.file_path = zip_path
        job.status = "completed"
        db.commit()
        logger.info("run_export: export %s completed (%s)", export_job_id, zip_path)
    except Exception as exc:  # noqa: BLE001
        logger.exception("run_export: export %s failed", export_job_id)
        db.rollback()
        try:
            job = db.get(ExportJob, export_job_id)
            if job is not None:
                job.status = "failed"
                job.error_message = str(exc)
                db.commit()
        except Exception:  # noqa: BLE001
            db.rollback()
            logger.exception("run_export: could not record failure for %s", export_job_id)
    finally:
        db.close()


def run_cleanup_old_exports(max_age_hours: int = EXPORT_RETENTION_HOURS) -> None:
    """Background-safe wrapper that opens its own DB session to sweep expired exports."""
    db = SessionLocal()
    try:
        cleaned = cleanup_old_exports(db, max_age_hours=max_age_hours)
        if cleaned:
            logger.info("run_cleanup_old_exports: removed %d expired export(s)", cleaned)
    except Exception:  # noqa: BLE001
        db.rollback()
        logger.exception("run_cleanup_old_exports: cleanup failed")
    finally:
        db.close()
