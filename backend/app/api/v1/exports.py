import os
from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import EXPORT_RETENTION_HOURS
from app.core.database import get_db
from app.models.export_job import ExportJob
from app.schemas.export import ExportCreateRequest, ExportJobResponse
from app.services.export_service import cleanup_old_exports
from app.storage.local_storage import STORAGE_DIR
from app.workers.process_export import run_cleanup_old_exports, run_export

router = APIRouter(prefix="/api/v1/exports", tags=["exports"])


@router.post("", response_model=ExportJobResponse)
@router.post("/", response_model=ExportJobResponse, include_in_schema=False)
def create_export(
    payload: ExportCreateRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    job = ExportJob(
        workspace_id=payload.workspace_id,
        status="pending",
        export_type=payload.export_type.strip() or "selection",
        image_ids=[str(iid) for iid in payload.image_ids],
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    background_tasks.add_task(run_cleanup_old_exports, EXPORT_RETENTION_HOURS)
    background_tasks.add_task(run_export, job.id)
    return job


@router.post("/cleanup")
def trigger_export_cleanup(db: Session = Depends(get_db)):
    cleaned = cleanup_old_exports(db, max_age_hours=EXPORT_RETENTION_HOURS)
    return {"cleaned_count": cleaned, "retention_hours": EXPORT_RETENTION_HOURS}


@router.get("/{export_id}", response_model=ExportJobResponse)
def get_export(export_id: UUID, db: Session = Depends(get_db)):
    job = db.get(ExportJob, export_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Export job not found")
    return job


@router.get("/{export_id}/download")
def download_export(export_id: UUID, db: Session = Depends(get_db)):
    job = db.get(ExportJob, export_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Export job not found")

    if job.status in ("pending", "processing"):
        raise HTTPException(
            status_code=409,
            detail=f"Export job is currently {job.status}; download is available once completed",
        )

    if job.status == "failed":
        raise HTTPException(
            status_code=400,
            detail=job.error_message or "Export job failed",
        )

    if not job.file_path or not os.path.isfile(job.file_path):
        raise HTTPException(status_code=404, detail="Export ZIP file not found on disk")

    base = os.path.realpath(STORAGE_DIR)
    resolved = os.path.realpath(job.file_path)
    if resolved != base and not resolved.startswith(base + os.sep):
        raise HTTPException(status_code=403, detail="Invalid export file path")

    download_name = f"visualfind_{job.export_type}_{str(job.id)[:8]}.zip"
    return FileResponse(
        job.file_path,
        media_type="application/zip",
        filename=download_name,
    )
