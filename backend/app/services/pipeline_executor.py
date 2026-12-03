import os
from collections import defaultdict
from uuid import UUID

from sqlalchemy.orm import Session

from app.ai.clustering import cluster_embeddings
from app.ai.duplicate_detection import find_duplicates
from app.core.config import DETECTION_CONFIDENCE_THRESHOLD
from app.models.detected_object import DetectedObject
from app.models.image import Image
from app.models.image_embedding import ImageEmbedding
from app.schemas.pipeline import PipelineStep, PipelineStepResult
from app.schemas.search import SearchFilter
from app.services.search_engine import execute_search
from app.storage.local_storage import get_path


def execute_pipeline(
    db: Session,
    workspace_id: UUID,
    steps: list[PipelineStep],
) -> tuple[list[Image], list[PipelineStepResult]]:
    """Execute validated pipeline steps sequentially, chaining results from step to step."""
    current_images = execute_search(db, workspace_id, SearchFilter(limit=200))
    step_results: list[PipelineStepResult] = []

    for idx, step in enumerate(steps):
        input_count = len(current_images)
        current_id_set = {img.id for img in current_images}
        groups: dict[str, list[UUID]] | None = None

        if step.type == "filter_object":
            matched = execute_search(
                db,
                workspace_id,
                SearchFilter(required_classes=step.object_classes, limit=200),
            )
            matched_ids = {img.id for img in matched}
            current_images = [img for img in current_images if img.id in matched_ids]

        elif step.type == "filter_quality":
            matched = execute_search(
                db,
                workspace_id,
                SearchFilter(quality_filter=step.quality_filter, limit=200),
            )
            matched_ids = {img.id for img in matched}
            current_images = [img for img in current_images if img.id in matched_ids]

        elif step.type == "filter_spatial":
            if step.spatial_relation is not None:
                matched = execute_search(
                    db,
                    workspace_id,
                    SearchFilter(spatial_relation=step.spatial_relation, limit=200),
                )
                matched_ids = {img.id for img in matched}
                current_images = [img for img in current_images if img.id in matched_ids]

        elif step.type == "filter_duplicates":
            items = []
            for img in current_images:
                path = get_path(img.storage_key)
                if os.path.isfile(path):
                    items.append((img.id, img.sha256, path))

            dup_groups = find_duplicates(items)
            drop_ids: set[UUID] = set()
            for grp in dup_groups:
                member_ids = [m.image_id for m in grp.members]
                if step.duplicate_mode == "exclude_all_duplicates":
                    drop_ids.update(member_ids)
                else:
                    # Known simplification: keeps the first member in `current_images` order
                    # (which is Image.created_at DESC from execute_search(), i.e. newest upload),
                    # ignoring image quality. Future improvement: keep the highest blur_score
                    # (sharpest) member of the group, using ImageAttribute data where available.
                    ordered = [img.id for img in current_images if img.id in set(member_ids)]
                    drop_ids.update(ordered[1:])

            current_images = [img for img in current_images if img.id not in drop_ids]

        elif step.type == "cluster":
            if current_id_set:
                rows = (
                    db.query(Image.id, ImageEmbedding.embedding)
                    .join(ImageEmbedding, ImageEmbedding.image_id == Image.id)
                    .filter(Image.id.in_(current_id_set))
                    .all()
                )
                grouped = cluster_embeddings(
                    [(iid, list(vec)) for iid, vec in rows],
                    min_cluster_size=step.min_cluster_size,
                )
                groups = {
                    ("outliers" if lbl == -1 else f"cluster_{lbl}"): iids
                    for lbl, iids in sorted(grouped.items(), key=lambda kv: kv[0])
                }
            else:
                groups = {}

        elif step.type == "group_by_objects":
            by_class: dict[str, list[UUID]] = defaultdict(list)
            if current_id_set:
                det_rows = (
                    db.query(DetectedObject.image_id, DetectedObject.class_name)
                    .filter(
                        DetectedObject.image_id.in_(current_id_set),
                        DetectedObject.confidence >= DETECTION_CONFIDENCE_THRESHOLD,
                    )
                    .all()
                )
                seen_pairs: set[tuple[str, UUID]] = set()
                for iid, cls_name in det_rows:
                    key = (cls_name, iid)
                    if key not in seen_pairs:
                        seen_pairs.add(key)
                        by_class[cls_name].append(iid)
            groups = dict(by_class)

        step_results.append(
            PipelineStepResult(
                step_index=idx,
                type=step.type,
                input_count=input_count,
                output_count=len(current_images),
                image_ids=[img.id for img in current_images],
                groups=groups,
            )
        )

    return current_images, step_results
