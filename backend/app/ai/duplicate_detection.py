from collections import defaultdict
from dataclasses import dataclass
from uuid import UUID

import imagehash
from PIL import Image as PILImage

PHASH_HAMMING_THRESHOLD = 8


@dataclass
class DuplicateMemberResult:
    image_id: UUID
    phash: str
    distance: int


@dataclass
class DuplicateGroupResult:
    match_type: str  # "exact_sha256" or "near_phash"
    members: list[DuplicateMemberResult]


def find_duplicates(images_with_paths: list[tuple[UUID, str, str]]) -> list[DuplicateGroupResult]:
    """Identify exact duplicates (by sha256) and near-duplicates (by perceptual hash).

    `images_with_paths` is a list of (image_id, sha256, file_path).
    """
    groups: list[DuplicateGroupResult] = []
    hashes: dict[UUID, imagehash.ImageHash] = {}

    for image_id, _, path in images_with_paths:
        with PILImage.open(path) as img:
            hashes[image_id] = imagehash.phash(img)

    # 1. Exact duplicates by SHA-256
    by_sha: dict[str, list[UUID]] = defaultdict(list)
    sha_by_id: dict[UUID, str] = {}
    for image_id, sha256, _ in images_with_paths:
        by_sha[sha256].append(image_id)
        sha_by_id[image_id] = sha256

    for _, ids in by_sha.items():
        if len(ids) >= 2:
            groups.append(
                DuplicateGroupResult(
                    match_type="exact_sha256",
                    members=[
                        DuplicateMemberResult(
                            image_id=iid,
                            phash=str(hashes[iid]),
                            distance=0,
                        )
                        for iid in ids
                    ],
                )
            )

    # 2. Near-duplicates by perceptual hash (excluding pairs that share the same sha256)
    ids = [item[0] for item in images_with_paths]
    parent = {iid: iid for iid in ids}

    def find(x: UUID) -> UUID:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: UUID, b: UUID) -> None:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    pair_distances: dict[tuple[UUID, UUID], int] = {}
    for i in range(len(ids)):
        for j in range(i + 1, len(ids)):
            a, b = ids[i], ids[j]
            if sha_by_id[a] == sha_by_id[b]:
                continue
            dist = int(hashes[a] - hashes[b])
            if dist <= PHASH_HAMMING_THRESHOLD:
                union(a, b)
                pair_distances[(a, b)] = dist
                pair_distances[(b, a)] = dist

    near_components: dict[UUID, list[UUID]] = defaultdict(list)
    for iid in ids:
        near_components[find(iid)].append(iid)

    for comp in near_components.values():
        if len(comp) >= 2:
            anchor = comp[0]
            members = [
                DuplicateMemberResult(
                    image_id=iid,
                    phash=str(hashes[iid]),
                    distance=0 if iid == anchor else pair_distances.get((anchor, iid), int(hashes[anchor] - hashes[iid])),
                )
                for iid in comp
            ]
            groups.append(DuplicateGroupResult(match_type="near_phash", members=members))

    return groups
