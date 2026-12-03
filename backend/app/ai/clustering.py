from collections import defaultdict
from uuid import UUID

import hdbscan
import numpy as np


def cluster_embeddings(
    items: list[tuple[UUID, list[float]]],
    min_cluster_size: int = 2,
) -> dict[int, list[UUID]]:
    """Cluster L2-normalized CLIP embeddings using HDBSCAN.

    Because embeddings are L2-normalized, Euclidean distance is monotonic with
    cosine distance: ||u - v||^2 = 2 * (1 - cos(u, v)).
    Returns {cluster_label: [image_id, ...]} where label -1 denotes noise/outliers.
    """
    if not items:
        return {}

    if len(items) < min_cluster_size:
        return {-1: [iid for iid, _ in items]}

    matrix = np.asarray([vec for _, vec in items], dtype=np.float32)
    # Aggressive/permissive defaults chosen for testing with very small datasets
    # (a handful of images). min_samples=1 makes HDBSCAN very reluctant to mark
    # anything as noise/outlier (-1), which caused a semantically meaningless cluster
    # in a 7-image test (an unrelated blurry image and a solid-color synthetic image
    # were forced into the same cluster rather than being left as noise). Revisit
    # these parameters once there is a larger, realistic image set (e.g. 50-100+
    # images) — at that scale, raise min_samples to reduce forced outlier groupings.
    clusterer = hdbscan.HDBSCAN(
        min_cluster_size=min_cluster_size,
        min_samples=1,
        metric="euclidean",
    )
    labels = clusterer.fit_predict(matrix)

    grouped: dict[int, list[UUID]] = defaultdict(list)
    for (image_id, _), label in zip(items, labels):
        grouped[int(label)].append(image_id)
    return dict(grouped)
