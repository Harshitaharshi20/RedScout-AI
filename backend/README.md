# RedScout AI - Backend

The intelligent core for RedScout AI, a next-generation candidate discovery platform.

## Architecture

The backend is built using a strict layered architecture enforcing SOLID principles, dependency injection, and complete multi-tenant data isolation.

### Core Technologies
- **FastAPI**: Asynchronous web framework.
- **SQLAlchemy 2.0**: ORM (using native Postgres `UUID` and `JSONB`).
- **PostgreSQL**: Primary transactional database.
- **FAISS**: Local vector index for high-speed dense embedding searches.
- **Google Gemini**: The generative AI workhorse for extraction and explainability.
- **Sentence-Transformers**: Local embeddings generator (`all-MiniLM-L6-v2`).

### Folder Structure
```text
backend/
├── app/
│   ├── ai/            # Core AI Infrastructure (Clients, Prompts, Retries, Parsers)
│   ├── api/           # REST Controllers (Auth, Jobs, Resumes, Intelligence)
│   ├── core/          # App Settings, Security, Exceptions, Logging
│   ├── database/      # SQLAlchemy Engine & Mixins
│   ├── documents/     # Resume Extractor & Normalizer (PDF/DOCX)
│   ├── intelligence/  # FAISS, Embeddings, Ranking Engine, Hidden Talent
│   ├── models/        # SQLAlchemy Declarative Models
│   ├── repositories/  # Database Persistence Layer
│   ├── schemas/       # Pydantic Request/Response validation
│   └── services/      # Business Logic Orchestration
├── alembic/           # Database Migrations
└── tests/             # Pytest Integration Suite
```

## AI Flow

1. **Job Creation**: Raw text -> `Gemini` -> Structured JSON Profile.
2. **Resume Upload**: Raw PDF -> `PDFExtractor` -> `Gemini` -> Structured Candidate Profile.
3. **Candidate Matching**:
    - **Embeddings**: Both profiles converted to dense vectors.
    - **Retrieval**: FAISS Cosine Similarity search.
    - **Ranking**: Deterministic 8-factor mathematical scoring.
    - **Hidden Talent**: `Gemini` detects transferable skills and growth potential.
    - **Explainability**: `Gemini` generates interview notes (Strengths/Weaknesses/Questions).

## API Flow

All API endpoints follow a standardized response wrapper:
```json
{
    "success": true,
    "message": "Operation completed",
    "data": {},
    "metadata": {}
}
```

Exceptions follow:
```json
{
    "success": false,
    "error": {
        "code": "ERROR_CODE",
        "message": "Human readable message",
        "details": []
    }
}
```

## Running Instructions

1. Configure `.env`:
```env
DATABASE_URL=postgresql+asyncpg://user:pass@localhost/redscout
GOOGLE_API_KEY=your_gemini_key
SECRET_KEY=your_jwt_secret
```
2. Install dependencies: `pip install -r requirements.txt`
3. Run migrations: `alembic upgrade head`
4. Start server: `uvicorn backend.app.main:app --reload`

## Testing Instructions
Run the integration suite via:
`pytest backend/tests/test_integration.py -v`

## Swagger / OpenAPI
Available automatically at `/api/v1/openapi.json` and `/docs` when the server is running. All models are heavily annotated using Pydantic V2 definitions.
