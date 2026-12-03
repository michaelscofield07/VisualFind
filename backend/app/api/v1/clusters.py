from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.ai.clustering import cluster_embeddings
from app.core.database import get_db
from app.models.cluster import Cluster, ClusterMember
from app.models.image import Image
from app.models.image_embedding import ImageEmbedding

router = APIRouter(prefix="/api/v1/clusters", tags=["clusters"])


class ClusterOut(BaseModel):
    id: UUID
    label: int
    image_ids: list[UUID]


class ClusterGenerateResponse(BaseModel):
    workspace_id: UUID
    clusters: list[ClusterOut]


@router.post("/generate/{workspace_id}", response_model=ClusterGenerateResponse)
def generate_clusters(workspace_id: UUID, db: Session = Depends(get_db)):
    rows = (
        db.query(Image.id, ImageEmbedding.embedding)
        .join(ImageEmbedding, ImageEmbedding.image_id == Image.id)
        .filter(Image.workspace_id == workspace_id, Image.deleted_at.is_(None))
        .all()
    )

    items = [(img_id, list(vec)) for img_id, vec in rows]
    grouped = cluster_embeddings(items)

    # Replace previous clusters for this workspace so re-generation stays idempotent.
    db.query(Cluster).filter(Cluster.workspace_id == workspace_id).delete()
    db.flush()

    out_clusters: list[ClusterOut] = []
    for label, image_ids in sorted(grouped.items(), key=lambda kv: kv[0]):
        row = Cluster(workspace_id=workspace_id, label=label)
        db.add(row)
        db.flush()

        for iid in image_ids:
            db.add(ClusterMember(cluster_id=row.id, image_id=iid))

        out_clusters.append(ClusterOut(id=row.id, label=label, image_ids=image_ids))

    db.commit()
    return ClusterGenerateResponse(workspace_id=workspace_id, clusters=out_clusters)
