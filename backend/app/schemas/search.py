from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class ObjectCondition(BaseModel):
    operator: Literal["AND", "OR", "NOT"] = "AND"
    class_names: list[str] = Field(default_factory=list)


class SpatialRelation(BaseModel):
    object_a: str
    relation: Literal["left_of", "right_of", "above", "below", "near"]
    object_b: str


class QualityFilter(BaseModel):
    min_blur_score: Optional[float] = None
    max_blur_score: Optional[float] = None
    min_brightness: Optional[float] = None
    max_brightness: Optional[float] = None


class SearchFilter(BaseModel):
    required_classes: list[str] = Field(default_factory=list)
    embedding: Optional[list[float]] = None
    color: Optional[str] = None
    conditions: list[ObjectCondition] = Field(default_factory=list)
    spatial_relation: Optional[SpatialRelation] = None
    quality_filter: Optional[QualityFilter] = None
    limit: int = Field(default=50, ge=1, le=200)
    offset: int = Field(default=0, ge=0)


class TextSearchRequest(BaseModel):
    query: str
    workspace_id: UUID
    limit: int = Field(default=50, ge=1, le=200)
    offset: int = Field(default=0, ge=0)


class ObjectsSearchRequest(BaseModel):
    object_classes: list[str] = Field(default_factory=list)
    workspace_id: UUID
    limit: int = Field(default=50, ge=1, le=200)
    offset: int = Field(default=0, ge=0)


class ConditionsSearchRequest(BaseModel):
    conditions: list[ObjectCondition] = Field(default_factory=list)
    workspace_id: UUID
    limit: int = Field(default=50, ge=1, le=200)
    offset: int = Field(default=0, ge=0)


class SpatialSearchRequest(BaseModel):
    workspace_id: UUID
    spatial_relation: SpatialRelation
    limit: int = Field(default=50, ge=1, le=200)
    offset: int = Field(default=0, ge=0)


class QualitySearchRequest(BaseModel):
    workspace_id: UUID
    min_blur_score: Optional[float] = None
    max_blur_score: Optional[float] = None
    min_brightness: Optional[float] = None
    max_brightness: Optional[float] = None
    limit: int = Field(default=50, ge=1, le=200)
    offset: int = Field(default=0, ge=0)
