# VisualFind

An AI-powered multi-object visual search and image workspace platform. Organize image collections into workspaces, run automated object detection and semantic embedding pipelines, detect duplicates, cluster similar visuals, and search with natural language.

---

## Features

- **Workspaces & Bulk Upload**: Organize images into separate workspaces with support for both individual image uploads and full folder uploads (`Upload Images` / `Upload Folder`).
- **Multi-Object Detection & Indexing**: Uses **YOLOv8** (`ultralytics`) and **Transformers / PyTorch** embeddings stored in **PostgreSQL + pgvector** for fast vector similarity search.
- **Natural Language Search**: Query across uploaded images and detected objects.
- **Duplicate Detection & Clustering**: Uses perceptual hashing (`ImageHash`) for near-duplicate detection and `HDBSCAN` / `scikit-learn` for visual clustering.
- **Pipelines & Exports**: Background job tracking, configurable processing pipelines, and workspace export downloads.

---

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS, Framer Motion, Three.js (`@react-three/fiber`), Lucide Icons
- **Backend**: FastAPI, Uvicorn, SQLAlchemy, Alembic, PyTorch, Ultralytics YOLOv8, Hugging Face Transformers, ImageHash, HDBSCAN
- **Database**: PostgreSQL 16 with `pgvector` (`pgvector/pgvector:pg16`)

---

## Project Structure

```text
videomind/
├── backend/                 # FastAPI API, AI pipelines, Alembic migrations, tests
│   ├── app/
│   │   ├── api/v1/          # workspaces, images, jobs, search, duplicates, clusters, pipelines, exports
│   │   └── core/
│   ├── alembic/             # Database migrations
│   ├── tests/               # Pytest suite
│   ├── .env.example
│   └── requirements.txt
├── frontend/                # Next.js 14 web application
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── package.json
└── docker-compose.yml       # PostgreSQL (pgvector), backend, and frontend services
```

---

## Quick Start (Local Development)

### 1. Start the PostgreSQL (`pgvector`) Database

Make sure Docker Desktop is running, then start the database container from the project root:

```bash
docker compose up -d db
```

### 2. Run the Backend (`FastAPI`)

```bash
cd backend

# Create and activate a virtual environment (Python 3.12)
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS / Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env to set DATABASE_URL and GROQ_API_KEY (if using Groq features)

# Run database migrations
alembic upgrade head

# Start the API server
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

- Backend API: `http://127.0.0.1:8000`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`

### 3. Run the Frontend (`Next.js`)

In a new terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env.local` if it does not exist:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

- Frontend App: `http://localhost:3000`

---

## Running Everything with Docker Compose

To build and run the database, backend, and frontend containers together:

```bash
docker compose up --build
```

---

## Verification & Tests

- **Backend tests**:
  ```bash
  cd backend
  pytest
  ```
- **Frontend typecheck & lint**:
  ```bash
  cd frontend
  npx tsc --noEmit
  npm run lint
  ```
