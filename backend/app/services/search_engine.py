from uuid import UUID

from sqlalchemy import exists, func, or_
from sqlalchemy.orm import Session, aliased

from app.core.config import DETECTION_CONFIDENCE_THRESHOLD
from app.models.detected_object import DetectedObject
from app.models.image import Image
from app.models.image_attribute import ImageAttribute
from app.models.image_embedding import ImageEmbedding
from app.schemas.search import SearchFilter, SpatialRelation

SPATIAL_NEAR_DISTANCE_RATIO = 0.25


def _has_detected_class(class_name: str):
    """SQL EXISTS predicate matching an image with a confident detection of `class_name`."""
    normalized = class_name.strip().lower()
    return exists().where(
        DetectedObject.image_id == Image.id,
        func.lower(DetectedObject.class_name) == normalized,
        DetectedObject.confidence >= DETECTION_CONFIDENCE_THRESHOLD,
    )


def _has_spatial_relation(rel: SpatialRelation):
    """SQL EXISTS predicate comparing bounding-box centers of two DetectedObject rows."""
    obj_a = aliased(DetectedObject)
    obj_b = aliased(DetectedObject)

    cx_a = (obj_a.x_min + obj_a.x_max) / 2.0
    cy_a = (obj_a.y_min + obj_a.y_max) / 2.0
    cx_b = (obj_b.x_min + obj_b.x_max) / 2.0
    cy_b = (obj_b.y_min + obj_b.y_max) / 2.0

    if rel.relation == "left_of":
        geom = cx_a < cx_b
    elif rel.relation == "right_of":
        geom = cx_a > cx_b
    elif rel.relation == "above":
        geom = cy_a < cy_b
    elif rel.relation == "below":
        geom = cy_a > cy_b
    else:  # "near"
        dx = cx_a - cx_b
        dy = cy_a - cy_b
        max_dist_sq = (SPATIAL_NEAR_DISTANCE_RATIO ** 2) * (
            Image.width * Image.width + Image.height * Image.height
        )
        geom = (Image.width.isnot(None)) & (Image.height.isnot(None)) & ((dx * dx + dy * dy) <= max_dist_sq)

    return exists().where(
        obj_a.image_id == Image.id,
        obj_b.image_id == Image.id,
        obj_a.id != obj_b.id,
        func.lower(obj_a.class_name) == rel.object_a.strip().lower(),
        func.lower(obj_b.class_name) == rel.object_b.strip().lower(),
        obj_a.confidence >= DETECTION_CONFIDENCE_THRESHOLD,
        obj_b.confidence >= DETECTION_CONFIDENCE_THRESHOLD,
        geom,
    )


def execute_search(db: Session, workspace_id: UUID, search_filter: SearchFilter) -> list[Image]:
    """Execute a unified search query over a workspace's non-deleted images."""
    query = db.query(Image).filter(
        Image.workspace_id == workspace_id,
        Image.deleted_at.is_(None),
    )

    for class_name in search_filter.required_classes:
        cleaned = class_name.strip()
        if cleaned:
            query = query.filter(_has_detected_class(cleaned))

    for clause in search_filter.conditions:
        names = [name.strip() for name in clause.class_names if name.strip()]
        if not names:
            continue
        if clause.operator == "AND":
            for name in names:
                query = query.filter(_has_detected_class(name))
        elif clause.operator == "OR":
            query = query.filter(or_(*[_has_detected_class(name) for name in names]))
        elif clause.operator == "NOT":
            for name in names:
                query = query.filter(~_has_detected_class(name))

    if search_filter.spatial_relation is not None:
        query = query.filter(_has_spatial_relation(search_filter.spatial_relation))

    qf = search_filter.quality_filter
    if qf is not None or search_filter.color is not None:
        attr_preds = [ImageAttribute.image_id == Image.id]
        if search_filter.color is not None:
            attr_preds.append(func.lower(ImageAttribute.dominant_color) == search_filter.color.strip().lower())
        if qf is not None:
            if qf.min_blur_score is not None:
                attr_preds.append(ImageAttribute.blur_score >= qf.min_blur_score)
            if qf.max_blur_score is not None:
                attr_preds.append(ImageAttribute.blur_score <= qf.max_blur_score)
            if qf.min_brightness is not None:
                attr_preds.append(ImageAttribute.brightness >= qf.min_brightness)
            if qf.max_brightness is not None:
                attr_preds.append(ImageAttribute.brightness <= qf.max_brightness)
        query = query.filter(exists().where(*attr_preds))

    if search_filter.embedding is not None:
        query = query.join(ImageEmbedding, ImageEmbedding.image_id == Image.id).order_by(
            ImageEmbedding.embedding.cosine_distance(search_filter.embedding).asc()
        )
    else:
        query = query.order_by(Image.created_at.desc())

    return query.offset(search_filter.offset).limit(search_filter.limit).all()
