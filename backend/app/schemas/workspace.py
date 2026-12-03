from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID

class WorkspaceCreate(BaseModel):
    name: str
    description: Optional[str] = None

class WorkspaceResponse(BaseModel):
    id: UUID
    name: str
    description: Optional[str]
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True