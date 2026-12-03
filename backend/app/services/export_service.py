import os
import zipfile
from collections import Counter
from datetime import datetime, timedelta
from uuid import UUID

from sqlalchemy.orm import Session

from app.core.config import EXPORT_RETENTION_HOURS
from app.models.export_job import ExportJob
from app.models.image import Image
from app.storage.local_storage import get_path


def _unique_arcname(filename: str, used: Counter) -> str:
    count = used[filename]
    used[filename] += 1
    if count == 0:
        return filename
    stem, ext = os.path.splitext(filename)
    return f"{stem}_{count + 1}{ext}"


def build_export_zip(db: Session, export_job_id: UUID, image_ids: list[UUID]) -> str:
    """Create a ZIP archive of the requested images using local_storage.get_path()."""
    if not image_ids:
        raise ValueError("Export requires at least one image_id")

    rows = (
        db.query(Image)
        .filter(Image.id.in_(image_ids), Image.deleted_at.is_(None))
        .all()
    )
    by_id = {row.id: row for row in rows}

    missing = [str(iid) for iid in image_ids if iid not in by_id]
    if missing:
        raise FileNotFoundError(f"Requested image(s) not found: {', '.join(missing)}")

    # Verify all source files exist before creating the archive
    sources: list[tuple[str, str]] = []
    used_names: Counter = Counter()
    for iid in image_ids:
        img = by_id[iid]
        src_path = get_path(img.storage_key)
        if not os.path.isfile(src_path):
            raise FileNotFoundError(f"Stored image file missing for {iid}: {img.storage_key}")
        arcname = _unique_arcname(img.filename, used_names)
        sources.append((src_path, arcname))

    zip_path = get_path(os.path.join("exports", f"export_{export_job_id}.zip"))
    os.makedirs(os.path.dirname(zip_path), exist_ok=True)
    tmp_path = f"{zip_path}.tmp"

    try:
        with zipfile.ZipFile(tmp_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for src_path, arcname in sources:
                zf.write(src_path, arcname=arcname)
        os.replace(tmp_path, zip_path)
    except Exception:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
        raise

    return zip_path


def cleanup_old_exports(db: Session, max_age_hours: int = EXPORT_RETENTION_HOURS) -> int:
    """Delete expired completed export ZIP files from disk and remove their ExportJob rows."""
    cutoff = datetime.utcnow() - timedelta(hours=max_age_hours)
    expired_jobs = (
        db.query(ExportJob)
        .filter(ExportJob.status == "completed", ExportJob.created_at < cutoff)
        .all()
    )

    cleaned = 0
    for job in expired_jobs:
        if job.file_path and os.path.isfile(job.file_path):
            os.remove(job.file_path)
        db.delete(job)
        cleaned += 1

    if cleaned:
        db.commit()
    return cleaned
