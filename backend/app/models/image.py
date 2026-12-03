from sqlalchemy import Column, String, DateTime, Integer, ForeignKey, BigInteger
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from app.core.database import Base
class Image(Base):
    __tablename__ = "images"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    workspace_id = Column(UUID(as_uuid=True), ForeignKey("workspaces.id"), nullable=False)
    filename = Column(String, nullable=False)
    storage_key = Column(String, nullable=False)
    sha256 = Column(String, nullable=False)
    width = Column(Integer)
    height = Column(Integer)
    format = Column(String)
    file_size = Column(BigInteger)
    status = Column(String, default="pending")
    deleted_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)