import os
import tempfile
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.image import ImageResponse
from app.schemas.search import (
    ConditionsSearchRequest,
    ObjectsSearchRequest,
    QualityFilter,
    QualitySearchRequest,
    SearchFilter,
    SpatialSearchRequest,
    TextSearchRequest,
)
from app.services.search_engine import execute_search

router = APIRouter(prefix="/api/v1/search", tags=["search"])


@router.post("/text", response_model=list[ImageResponse])
def search_by_text(payload: TextSearchRequest, db: Session = Depends(get_db)):
    query_text = payload.query.strip()
    if not query_text:
        raise HTTPException(status_code=400, detail="Query text cannot be empty")

    from app.ai.embeddings import embed_text

    embedding = embed_text(query_text)
    search_filter = SearchFilter(
        embedding=embedding,
        limit=payload.limit,
        offset=payload.offset,
    )
    return execute_search(db, payload.workspace_id, search_filter)


@router.post("/objects", response_model=list[ImageResponse])
def search_by_objects(payload: ObjectsSearchRequest, db: Session = Depends(get_db)):
    search_filter = SearchFilter(
        required_classes=payload.object_classes,
        limit=payload.limit,
        offset=payload.offset,
    )
    return execute_search(db, payload.workspace_id, search_filter)


@router.post("/conditions", response_model=list[ImageResponse])
def search_by_conditions(payload: ConditionsSearchRequest, db: Session = Depends(get_db)):
    search_filter = SearchFilter(
        conditions=payload.conditions,
        limit=payload.limit,
        offset=payload.offset,
    )
    return execute_search(db, payload.workspace_id, search_filter)


@router.post("/reference", response_model=list[ImageResponse])
def search_by_reference(
    workspace_id: UUID = Form(...),
    file: UploadFile = File(...),
    limit: int = Form(50),
    offset: int = Form(0),
    db: Session = Depends(get_db),
):
    from app.ai.embeddings import embed_image

    suffix = os.path.splitext(file.filename or "")[1] or ".jpg"
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(file.file.read())
            tmp_path = tmp.name
        embedding = embed_image(tmp_path)
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)

    search_filter = SearchFilter(
        embedding=embedding,
        limit=limit,
        offset=offset,
    )
    return execute_search(db, workspace_id, search_filter)


@router.post("/spatial", response_model=list[ImageResponse])
def search_by_spatial(payload: SpatialSearchRequest, db: Session = Depends(get_db)):
    search_filter = SearchFilter(
        spatial_relation=payload.spatial_relation,
        limit=payload.limit,
        offset=payload.offset,
    )
    return execute_search(db, payload.workspace_id, search_filter)


@router.post("/quality", response_model=list[ImageResponse])
def search_by_quality(payload: QualitySearchRequest, db: Session = Depends(get_db)):
    search_filter = SearchFilter(
        quality_filter=QualityFilter(
            min_blur_score=payload.min_blur_score,
            max_blur_score=payload.max_blur_score,
            min_brightness=payload.min_brightness,
            max_brightness=payload.max_brightness,
        ),
        limit=payload.limit,
        offset=payload.offset,
    )
    return execute_search(db, payload.workspace_id, search_filter)
