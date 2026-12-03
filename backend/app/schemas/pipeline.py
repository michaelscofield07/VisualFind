from datetime import datetime
from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.image import ImageResponse
from app.schemas.search import QualityFilter, SpatialRelation

PipelineStepType = Literal[
    "filter_object",
    "filter_quality",
    "filter_duplicates",
    "group_by_objects",
    "cluster",
    "filter_spatial",
]


class PipelineStep(BaseModel):
    model_config = ConfigDict(extra="forbid")

    type: PipelineStepType
    object_classes: list[str] = Field(default_factory=list)
    quality_filter: Optional[QualityFilter] = None
    spatial_relation: Optional[SpatialRelation] = None
    duplicate_mode: Literal["keep_one_per_group", "exclude_all_duplicates"] = "keep_one_per_group"
    min_cluster_size: int = Field(default=2, ge=2)
    description: Optional[str] = None


class PipelinePlan(BaseModel):
    model_config = ConfigDict(extra="forbid")

    steps: list[PipelineStep] = Field(default_factory=list)
    error: Optional[str] = None


class PipelineInterpretRequest(BaseModel):
    instruction: str
    workspace_id: UUID


class PipelineInterpretResponse(BaseModel):
    workspace_id: UUID
    instruction: str
    steps: list[PipelineStep]


class PipelineCreateRequest(BaseModel):
    workspace_id: UUID
    name: str
    steps: list[PipelineStep]


class PipelineResponse(BaseModel):
    id: UUID
    workspace_id: UUID
    name: str
    steps: list[PipelineStep]
    created_at: datetime

    class Config:
        from_attributes = True


class PipelineStepResult(BaseModel):
    step_index: int
    type: PipelineStepType
    input_count: int
    output_count: int
    image_ids: list[UUID]
    groups: Optional[dict[str, list[UUID]]] = None


class PipelineRunResponse(BaseModel):
    id: UUID
    pipeline_id: UUID
    status: str
    images: list[ImageResponse]
    steps: list[PipelineStepResult]
    created_at: datetime


class PipelineRunSummary(BaseModel):
    id: UUID
    pipeline_id: UUID
    status: str
    result_image_ids: list[UUID]
    created_at: datetime

    class Config:
        from_attributes = True
