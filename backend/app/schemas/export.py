from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field


class ExportCreateRequest(BaseModel):
    workspace_id: UUID
    export_type: str = "selection"
    image_ids: list[UUID] = Field(default_factory=list)


class ExportJobResponse(BaseModel):
    id: UUID
    workspace_id: UUID
    status: str
    export_type: str
    image_ids: list[str]
    file_path: Optional[str] = None
    error_message: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
