import os
import shutil

STORAGE_DIR = "storage_data"


def _resolve_safe_path(key: str) -> str:
    """Resolve `key` inside STORAGE_DIR and reject any path traversal escape."""
    base = os.path.realpath(STORAGE_DIR)
    # Normalize forward/backslashes before joining
    rel = key.replace("\\", "/").lstrip("/")
    target = os.path.realpath(os.path.join(base, rel))
    if target != base and not target.startswith(base + os.sep):
        raise ValueError(f"Invalid storage key (path traversal rejected): {key}")
    return target


def save(file, filename: str) -> str:
    os.makedirs(STORAGE_DIR, exist_ok=True)
    key = f"{filename}"
    path = _resolve_safe_path(key)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        shutil.copyfileobj(file, f)
    return key


def get_path(key: str) -> str:
    return _resolve_safe_path(key)
