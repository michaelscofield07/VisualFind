from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.workspace import Workspace
from app.schemas.workspace import WorkspaceCreate, WorkspaceResponse
router = APIRouter(prefix="/api/v1/workspaces", tags=["workspaces"])
@router.post("/", response_model=WorkspaceResponse)
def create_workspace(data: WorkspaceCreate, db: Session = Depends(get_db)):
    workspace = Workspace(name=data.name, description=data.description)
    db.add(workspace)
    db.commit()
    db.refresh(workspace)
    return workspace
@router.get("/", response_model=list[WorkspaceResponse])
def list_workspaces(db: Session = Depends(get_db)):
    return db.query(Workspace).all()