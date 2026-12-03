import io
import os
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from PIL import Image as PILImage
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

from app.core.config import settings
from app.core.database import Base, get_db
from app.main import app as fastapi_app
import app.models.workspace  # noqa: F401
import app.models.image  # noqa: F401
import app.models.detected_object  # noqa: F401
import app.models.image_embedding  # noqa: F401
import app.models.processing_job  # noqa: F401
import app.models.image_attribute  # noqa: F401
import app.models.duplicate_group  # noqa: F401
import app.models.cluster  # noqa: F401
import app.models.pipeline  # noqa: F401
import app.models.export_job  # noqa: F401
import app.storage.local_storage as local_storage

TEST_DATABASE_URL = os.environ.get(
    "TEST_DATABASE_URL",
    settings.database_url.rsplit("/", 1)[0] + "/visualfind_test",
)

test_engine = create_engine(TEST_DATABASE_URL)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    with test_engine.connect() as conn:
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        conn.commit()
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture()
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        # Clean all tables between tests so committed data never leaks across tests
        with test_engine.begin() as conn:
            for table in reversed(Base.metadata.sorted_tables):
                conn.execute(table.delete())


@pytest.fixture()
def storage_dir(tmp_path, monkeypatch):
    monkeypatch.setattr(local_storage, "STORAGE_DIR", str(tmp_path))
    import app.api.v1.exports as exports_api
    monkeypatch.setattr(exports_api, "STORAGE_DIR", str(tmp_path))
    return tmp_path


@pytest.fixture()
def client(db_session, storage_dir):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    fastapi_app.dependency_overrides[get_db] = override_get_db
    with patch("app.api.v1.images.run_analysis") as _mock_analysis, \
         patch("app.api.v1.exports.run_export") as _mock_export, \
         patch("app.api.v1.exports.run_cleanup_old_exports") as _mock_cleanup:
        with TestClient(fastapi_app) as c:
            yield c
    fastapi_app.dependency_overrides.clear()


def make_jpeg_bytes(color=(120, 40, 200), size=(64, 48)) -> bytes:
    buf = io.BytesIO()
    PILImage.new("RGB", size, color=color).save(buf, format="JPEG")
    return buf.getvalue()
