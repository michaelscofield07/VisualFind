import os
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.ai.duplicate_detection import find_duplicates
from app.core.database import get_db
from app.models.duplicate_group import DuplicateGroup, DuplicateGroupMember
from app.models.image import Image
from app.storage.local_storage import get_path

router = APIRouter(prefix="/api/v1/duplicates", tags=["duplicates"])


class DuplicateMemberOut(BaseModel):
    image_id: UUID
    phash: str | None
    distance: int | None


class DuplicateGroupOut(BaseModel):
    id: UUID
    match_type: str
    members: list[DuplicateMemberOut]


class DuplicateScanResponse(BaseModel):
    workspace_id: UUID
    groups: list[DuplicateGroupOut]


@router.post("/scan/{workspace_id}", response_model=DuplicateScanResponse)
def scan_duplicates(workspace_id: UUID, db: Session = Depends(get_db)):
    images = (
        db.query(Image)
        .filter(Image.workspace_id == workspace_id, Image.deleted_at.is_(None))
        .all()
    )

    items: list[tuple[UUID, str, str]] = []
    for img in images:
        path = get_path(img.storage_key)
        if os.path.isfile(path):
            items.append((img.id, img.sha256, path))

    detected_groups = find_duplicates(items)

    # Replace previous scan results for this workspace so re-scans stay idempotent.
    db.query(DuplicateGroup).filter(DuplicateGroup.workspace_id == workspace_id).delete()
    db.flush()

    out_groups: list[DuplicateGroupOut] = []
    for grp in detected_groups:
        row = DuplicateGroup(workspace_id=workspace_id, match_type=grp.match_type)
        db.add(row)
        db.flush()

        out_members: list[DuplicateMemberOut] = []
        for m in grp.members:
            db.add(
                DuplicateGroupMember(
                    group_id=row.id,
                    image_id=m.image_id,
                    phash=m.phash,
                    distance=m.distance,
                )
            )
            out_members.append(
                DuplicateMemberOut(image_id=m.image_id, phash=m.phash, distance=m.distance)
            )

        out_groups.append(
            DuplicateGroupOut(id=row.id, match_type=grp.match_type, members=out_members)
        )

    db.commit()
    return DuplicateScanResponse(workspace_id=workspace_id, groups=out_groups)
