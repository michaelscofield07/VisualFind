import mimetypes
import os
from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.image import Image
from app.schemas.image import ImageResponse
from app.services.image_service import upload_image
from app.storage.local_storage import get_path
from app.workers.process_image import run_analysis

router = APIRouter(prefix="/api/v1/workspaces", tags=["images"])
files_router = APIRouter(prefix="/api/v1/images", tags=["images"])


@router.post("/{workspace_id}/images", response_model=ImageResponse)
def upload(workspace_id: str, file: UploadFile, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    image = upload_image(db, workspace_id, file)
    background_tasks.add_task(run_analysis, image.id)
    return image


@router.get("/{workspace_id}/images", response_model=list[ImageResponse])
def list_images(workspace_id: UUID, db: Session = Depends(get_db)):
    return (
        db.query(Image)
        .filter(Image.workspace_id == workspace_id, Image.deleted_at.is_(None))
        .order_by(Image.created_at.desc())
        .all()
    )


@files_router.get("/{image_id}/file")
def get_image_file(image_id: UUID, db: Session = Depends(get_db)):
    """Serve the stored bytes for an image.

    ImageResponse intentionally carries no URL, so the frontend builds this path
    from the image id. Reads through the storage abstraction so a future S3
    backend only has to change app/storage/.
    """
    image = db.get(Image, image_id)
    if image is None or image.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Image not found")

    path = get_path(image.storage_key)
    if not os.path.isfile(path):
        raise HTTPException(status_code=404, detail="Image file missing from storage")

    media_type = mimetypes.guess_type(image.storage_key)[0] or "application/octet-stream"
    return FileResponse(path, media_type=media_type, filename=image.filename)
