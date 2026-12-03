FROM python:3.12-slim

WORKDIR /app

# OpenCV & psycopg2 runtime dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Split pip installs into lean cached layers so WSL2 /tmp & memory are not exhausted
RUN pip install --no-cache-dir torch torchvision --index-url https://download.pytorch.org/whl/cpu

RUN pip install --no-cache-dir \
    fastapi uvicorn sqlalchemy psycopg2-binary pgvector alembic \
    pydantic pydantic-settings python-dotenv python-multipart requests

RUN pip install --no-cache-dir \
    pillow opencv-python-headless ImageHash hdbscan transformers ultralytics

COPY . .

RUN mkdir -p /app/storage_data/exports

EXPOSE 8000

CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
