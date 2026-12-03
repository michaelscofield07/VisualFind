from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.processing_job import ProcessingJob
from app.schemas.image import JobResponse

router = APIRouter(prefix="/api/v1/jobs", tags=["jobs"])


@router.get("/{image_id}", response_model=JobResponse)
def get_latest_job(image_id: UUID, db: Session = Depends(get_db)):
    """Return the most recent processing job for an image."""
    job = (
        db.query(ProcessingJob)
        .filter(ProcessingJob.image_id == image_id)
        .order_by(ProcessingJob.created_at.desc(), ProcessingJob.id.desc())
        .first()
    )
    if job is None:
        raise HTTPException(status_code=404, detail="No processing job found for this image")
    return job
