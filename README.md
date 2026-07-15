# RedScout AI Hiring Assistant

An intelligent, explainable AI recruitment assistant that structures unstructured resume documents, identifies hidden talent signals, and matches candidates to positions with explainable, human-like logic.

---

## 🚀 Key Features

* **Resume Structured Parsing**: Parses raw `.pdf` and `.docx` resumes into highly structured JSON profiles using Google Gemini.
* **Explainable Matching**: Computes overall matching scores and outputs detailed natural language explanations of strengths, alignment gaps, and hidden talents.
* **Telemetry Dashboard**: Tracks hiring statistics, active pipelines, and system connectivity (PostgreSQL, FAISS, Gemini) in real time.
* **Vector Semantic Search**: Leverages local FAISS vector indices for semantic candidate retrieval based on sentence embedding proximity.
* **Multi-tenant Organization Isolation**: Strictly isolates all jobs, resumes, candidates, and AI logs under the authenticated user's organization.

---

## 🛠️ Tech Stack

### Backend
* **Web Framework**: FastAPI (Uvicorn ASGI server)
* **Vector Store**: FAISS (Facebook AI Similarity Search)
* **Embeddings**: Sentence Transformers (`all-MiniLM-L6-v2`)
* **LLM Core**: Google Gemini API (`gemini-1.5-flash` / `gemini-2.0-flash`)
* **Database**: PostgreSQL (SQLAlchemy Async engine, Alembic migrations)

### Frontend
* **Core**: Next.js 16 (React 19, TypeScript)
* **Styling**: Vanilla Tailwind CSS v4
* **State Management**: Zustand
* **Client Data Fetching**: Axios & React Query

---

## 📦 Docker Orchestration Setup

Docker is the recommended approach for starting all microservices (Frontend, Backend, and PostgreSQL database) with network isolation.

### Prerequisites
* Docker and Docker Compose installed.
* A Google Gemini API Key.

### Quick Start
1. **Clone the repository** and navigate to the directory:
   ```bash
   cd RedScout-AI
   ```
2. **Create the environment file** from the template:
   ```bash
   cp .env.example .env
   ```
3. **Configure your credentials** in `.env`:
   * Set `GOOGLE_API_KEY` to your Gemini key.
   * Generate a secure string for `JWT_SECRET`.
4. **Boot all services**:
   ```bash
   docker compose up --build -d
   ```
5. **Verify health**:
   * Frontend will be accessible at: `http://localhost:3000`
   * Backend API docs at: `http://localhost:8000/docs`
   * Readiness status at: `http://localhost:8000/api/v1/health`

---

## 💻 Local Developer Setup (Without Docker)

### Backend Local Setup
1. Navigate into the backend directory and create a virtual environment:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Create `.env` in the `backend` folder and configure database settings:
   ```bash
   cp .env.example .env
   ```
4. Run Alembic migrations:
   ```bash
   alembic upgrade head
   ```
5. Run the development server:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

### Frontend Local Setup
1. Navigate into the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Next.js development server:
   ```bash
   npm run dev
   ```

---

## 🧪 Running Tests

### Backend Unit & Integration Tests
Set `PYTHONPATH` to include the project root, configure environment credentials, and execute `pytest`:
```bash
# On Windows PowerShell
$env:PYTHONPATH="c:\path\to\RedScout-AI"
venv\Scripts\pytest

# On Linux/macOS
export PYTHONPATH=$(pwd)
venv/bin/pytest
```

---

## ☁️ Production Deployment Instructions

### Database (Neon PostgreSQL / Supabase)
1. Create a serverless PostgreSQL database on **Neon.tech** or **Supabase**.
2. Copy the connection string. Replace the driver with `+asyncpg` for SQLAlchemy compatibility (e.g. `postgresql+asyncpg://...`).

### Backend (Railway / Render)
1. Deploy the `backend/` subfolder.
2. Railway and Render will auto-detect the `Dockerfile` and build it.
3. Configure the following Environment Variables in the service settings:
   * `DATABASE_URL` (your Neon/Supabase asyncpg string)
   * `JWT_SECRET` (generate a secure random 32-byte string)
   * `GOOGLE_API_KEY` (Gemini API key)
   * `ALLOWED_ORIGINS` (JSON list including your production frontend URL)

### Frontend (Vercel)
1. Connect the repository to **Vercel**.
2. Set the root directory of the project to `frontend`.
3. Add the build-time environment variable:
   * `NEXT_PUBLIC_API_URL` pointing to your production backend API URL (e.g., `https://backend.redscout.ai/api/v1`).
4. Click **Deploy**.
