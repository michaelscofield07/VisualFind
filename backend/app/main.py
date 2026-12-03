from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1 import workspaces, images, jobs, search, duplicates, clusters, pipelines, exports

app = FastAPI()

allowed_origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(workspaces.router)
app.include_router(images.router)
app.include_router(images.files_router)
app.include_router(jobs.router)
app.include_router(search.router)
app.include_router(duplicates.router)
app.include_router(clusters.router)
app.include_router(pipelines.router)
app.include_router(exports.router)