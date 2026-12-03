from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID

class DetectedObjectResponse(BaseModel):
    class_name: str
    confidence: float
    x_min: int
    y_min: int
    x_max: int
    y_max: int
    class Config:
        from_attributes = True

class ImageResponse(BaseModel):
    id: UUID
    filename: str
    width: Optional[int]
    height: Optional[int]
    format: Optional[str]
    status: str
    created_at: datetime
    class Config:
        from_attributes = True

class JobResponse(BaseModel):
    id: UUID
    image_id: UUID
    status: str
    error_message: Optional[str]
    class Config:
        from_attributes = True