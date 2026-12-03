# Backend notes (VisualFind API)

Local API: `http://127.0.0.1:8000` · Postgres (pgvector) via `docker-compose.yml` → `localhost:5432/visualfind`
(`postgresql+psycopg2://visualfind:visualfind@localhost:5432/visualfind`, container `videomind-db-1`).

## `uvicorn --reload` does not reliably reload this app

`StatReload` *does* detect file changes and logs `Reloading...`, but the old worker
process cannot exit gracefully because torch's background threads keep it alive.
The result is that the previous module state keeps serving requests **silently** —
the log says "reloaded" while your new code is not running. This costs hours if you
assume hot-reload worked (it already caused a wrong diagnosis on `app/ai/embeddings.py`).

### Fix: restart manually after every Python edit

1. Kill whatever is listening on port 8000 (this kills both the reloader and its child worker):

   ```powershell
   Get-NetTCPConnection -LocalPort 8000 -State Listen | Stop-Process -Id $_.OwningProcess -Force
   ```

2. Confirm there are **0 listeners** on port 8000 before restarting:

   ```powershell
   (Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue | Measure-Object).Count
   ```

3. Restart:

   ```powershell
   cd backend; .\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```

4. Sanity-check that the **new** code is live before testing further — hit
   `/openapi.json` and confirm the expected path is present, or hit an endpoint whose
   response you just changed. Do not start testing until you have seen the new behaviour
   in a response.

The same applies to the CLIP/YOLO caches: they are loaded at import time inside the
worker, so a stale process keeps serving stale models too.

## Known design decisions

- **`model_version` on `DetectedObject` and `ImageEmbedding`** — every detection and
  embedding row records the model that produced it (`yolov8s`, `clip-vit-base-patch32`).
  This is deliberate: model upgrades can then run side by side, and old rows stay
  interpretable/queryable instead of being silently mixed with new vectors.
- **Soft delete via `deleted_at` instead of hard deletes** — `images.deleted_at` is
  nullable; a non-null value means the row is deleted. List/read endpoints filter
  `deleted_at IS NULL` (`GET /api/v1/workspaces/{id}/images` does this). Rows are kept so
  storage keys, hashes and analysis history remain auditable and restorable.
- **Storage abstraction in `app/storage/local_storage.py`** — the API never touches
  filesystem paths directly; it goes through `save()` / `get_path()`. Moving to S3 later
  should only require changing that one module, not the routers or workers.

## Gotchas worth remembering

- `transformers` 5.x: `CLIPModel.get_image_features()` returns a `BaseModelOutputWithPooling`,
  **not** a tensor. `output.pooler_output` is already the projected 512-dim CLIP embedding —
  do not run it through `visual_projection` again (that fails with `1x512` vs `768x512`).
- Background analysis runs in FastAPI `BackgroundTasks`, after the request session is
  closed, so `app/workers/process_image.py` opens its own `SessionLocal()`.
- `python-multipart` is required for `UploadFile`; it is in `requirements.txt`.
- CORS is currently pinned to `http://localhost:3000`. The frontend must be opened at
  `localhost:3000`, not `127.0.0.1:3000`, or the browser blocks the API calls.
