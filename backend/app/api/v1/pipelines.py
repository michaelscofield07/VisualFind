from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.pipeline import Pipeline, PipelineRun
from app.schemas.image import ImageResponse
from app.schemas.pipeline import (
    PipelineCreateRequest,
    PipelineInterpretRequest,
    PipelineInterpretResponse,
    PipelineResponse,
    PipelineRunResponse,
    PipelineRunSummary,
    PipelineStep,
)
from app.services.pipeline_executor import execute_pipeline
from app.services.pipeline_interpreter import interpret_instruction

router = APIRouter(prefix="/api/v1/pipelines", tags=["pipelines"])


@router.post("/interpret", response_model=PipelineInterpretResponse)
def interpret_pipeline(payload: PipelineInterpretRequest):
    try:
        steps = interpret_instruction(payload.instruction)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return PipelineInterpretResponse(
        workspace_id=payload.workspace_id,
        instruction=payload.instruction,
        steps=steps,
    )


@router.post("", response_model=PipelineResponse)
@router.post("/", response_model=PipelineResponse, include_in_schema=False)
def create_pipeline(payload: PipelineCreateRequest, db: Session = Depends(get_db)):
    row = Pipeline(
        workspace_id=payload.workspace_id,
        name=payload.name.strip() or "Custom Pipeline",
        steps=[s.model_dump(mode="json") for s in payload.steps],
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.post("/{pipeline_id}/run", response_model=PipelineRunResponse)
def run_pipeline(pipeline_id: UUID, db: Session = Depends(get_db)):
    pipeline = db.get(Pipeline, pipeline_id)
    if pipeline is None:
        raise HTTPException(status_code=404, detail="Pipeline not found")

    validated_steps = [PipelineStep.model_validate(s) for s in (pipeline.steps or [])]
    final_images, step_results = execute_pipeline(db, pipeline.workspace_id, validated_steps)

    run = PipelineRun(
        pipeline_id=pipeline.id,
        status="completed",
        result_image_ids=[str(img.id) for img in final_images],
    )
    db.add(run)
    db.commit()
    db.refresh(run)

    return PipelineRunResponse(
        id=run.id,
        pipeline_id=pipeline.id,
        status=run.status,
        images=[ImageResponse.model_validate(img) for img in final_images],
        steps=step_results,
        created_at=run.created_at,
    )


@router.get("/{pipeline_id}/runs", response_model=list[PipelineRunSummary])
def list_pipeline_runs(pipeline_id: UUID, db: Session = Depends(get_db)):
    pipeline = db.get(Pipeline, pipeline_id)
    if pipeline is None:
        raise HTTPException(status_code=404, detail="Pipeline not found")

    return (
        db.query(PipelineRun)
        .filter(PipelineRun.pipeline_id == pipeline_id)
        .order_by(PipelineRun.created_at.desc())
        .all()
    )
