import hashlib
import io
import os

from fastapi import HTTPException
from PIL import Image as PILImage, UnidentifiedImageError
from sqlalchemy.orm import Session

from app.core.config import MAX_UPLOAD_BYTES
from app.models.image import Image
from app.storage.local_storage import save

ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}


def upload_image(db: Session, workspace_id, file):
    contents = file.file.read(MAX_UPLOAD_BYTES + 1)
    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum allowed size of {MAX_UPLOAD_BYTES // (1024 * 1024)}MB",
        )

    try:
        with PILImage.open(io.BytesIO(contents)) as img:
            img.verify()
        with PILImage.open(io.BytesIO(contents)) as img:
            width, height = img.size
            img_format = img.format
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise HTTPException(status_code=400, detail="Invalid or corrupted image file") from exc

    if img_format not in ALLOWED_IMAGE_FORMATS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported image format '{img_format}'. Allowed: JPEG, PNG, WEBP.",
        )

    sha256 = hashlib.sha256(contents).hexdigest()
    safe_filename = os.path.basename(file.filename or "upload.jpg").replace("..", "_")
    if not safe_filename:
        safe_filename = "upload.jpg"

    file.file.seek(0)
    key = save(file.file, f"{sha256}_{safe_filename}")

    image = Image(
        workspace_id=workspace_id,
        filename=safe_filename,
        storage_key=key,
        sha256=sha256,
        width=width,
        height=height,
        format=img_format,
        file_size=len(contents),
        status="pending",
    )
    db.add(image)
    db.commit()
    db.refresh(image)
    return image
