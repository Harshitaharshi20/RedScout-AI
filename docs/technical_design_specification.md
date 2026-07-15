# Technical Design Specification (TDS)
**Project Name:** RedScout AI
**Phase:** Version 1.0 (MVP)

---

## 1. Detailed System Architecture
RedScout AI follows a decoupled Client-Server architecture. The frontend is a Next.js web application that communicates via RESTful JSON APIs with a Python-based FastAPI backend. The backend acts as the orchestrator, integrating with a relational database (SQLite/PostgreSQL) for structured data storage, a local FAISS index for vector embeddings, and external AI APIs (Google Gemini) for language generation.

## 2. Complete Backend Architecture
The backend adheres to a layered architecture to ensure separation of concerns:
- **Presentation Layer (Routers):** FastAPI routing, handling HTTP requests, Pydantic request validation, and HTTP response formatting.
- **Service Layer:** Business logic orchestration. Bridges controllers with data access and AI modules.
- **Data Access Layer (Repositories):** SQLAlchemy ORM for relational database interactions, abstracting SQL queries.
- **AI/ML Layer:** Handles text extraction, Sentence-Transformers embeddings, FAISS indexing, and LLM orchestration (Gemini).

## 3. Complete Frontend Architecture
The frontend leverages the **Next.js App Router** for server-side rendering (SSR) and client-side routing.
- **UI Framework:** React with Tailwind CSS and `shadcn/ui` components for an enterprise look.
- **Data Fetching:** **React Query (@tanstack/react-query)** for caching, syncing, and updating server state.
- **Form Handling:** `react-hook-form` with `zod` for client-side validation.

## 4. Folder-by-Folder and File-by-File Responsibilities
### Backend (`/backend`)
- `app/api/`
  - `endpoints/jobs.py`: Routes for CRUD operations on JDs.
  - `endpoints/candidates.py`: Routes for resume upload and candidate management.
  - `endpoints/discovery.py`: Routes for semantic search and ranking.
- `app/core/`
  - `config.py`: Environment variable loading (`pydantic-settings`).
  - `database.py`: SQLAlchemy session and engine setup.
- `app/services/`
  - `job_service.py`: Business logic for jobs.
  - `candidate_service.py`: Resume processing orchestration.
  - `match_service.py`: Orchestrates embedding generation, FAISS retrieval, and Gemini explanations.
- `app/ai/`
  - `parser.py`: Extracts text from PDF/DOCX (using `pdfplumber` / `python-docx`).
  - `embeddings.py`: Wraps `sentence-transformers` to generate vectors.
  - `faiss_store.py`: Manages the FAISS index (add, search, save, load).
  - `gemini_client.py`: Handles prompts and API calls to Google Gemini.
- `app/models/`
  - `domain.py`: SQLAlchemy database models (Job, Candidate, Match).
- `app/schemas/`
  - `pydantic_models.py`: Input/Output validation schemas.
- `app/main.py`: FastAPI app initialization and CORS setup.

### Frontend (`/frontend`)
- `src/app/`
  - `page.tsx`: Dashboard / landing.
  - `jobs/[id]/page.tsx`: Job details and match results.
  - `candidates/[id]/page.tsx`: Individual candidate profile.
- `src/components/`
  - `ui/`: `shadcn/ui` atomic components (Buttons, Cards, Modals).
  - `features/`: Complex components (e.g., `ExplainabilityPanel.tsx`, `MatchScoreCircle.tsx`).
- `src/lib/`
  - `api.ts`: Axios/Fetch wrapper with interceptors.
  - `utils.ts`: Helper functions (e.g., `tailwind-merge`).

## 5. Database Schema
**Table: `jobs`**
- `id` (UUID, Primary Key)
- `title` (String, Indexed)
- `description` (Text)
- `extracted_skills` (JSON)
- `created_at` (Timestamp)

**Table: `candidates`**
- `id` (UUID, Primary Key)
- `name` (String)
- `email` (String, Unique)
- `raw_resume_text` (Text)
- `structured_data` (JSON - skills, experience)
- `created_at` (Timestamp)

**Table: `matches`** (Stores pre-calculated or cached matches)
- `id` (UUID, Primary Key)
- `job_id` (UUID, Foreign Key)
- `candidate_id` (UUID, Foreign Key)
- `semantic_score` (Float)
- `heuristic_score` (Float)
- `is_hidden_gem` (Boolean)
- `gemini_explanation` (JSON - Strengths, Gaps)
- `created_at` (Timestamp)

*Indexes:* Foreign keys (`job_id`, `candidate_id`) are indexed for fast joins.

## 6. API Contracts
- `POST /api/jobs` -> Creates a JD. Returns Job ID.
- `POST /api/candidates/upload` -> Multipart form-data. Parses resume, generates embeddings. Returns Candidate ID.
- `GET /api/discovery/match/{job_id}` -> Returns ranked list of candidates `[{candidate_id, name, final_score, is_hidden_gem}]`.
- `POST /api/discovery/explain` -> Body: `{job_id, candidate_id}`. Returns Gemini explanation JSON.

## 7. Authentication and Authorization Design
*Hackathon MVP Scope:* To remove friction during demo judging, we will implement a lightweight mock-auth or a single static JWT Admin token using FastAPI's `OAuth2PasswordBearer`. In a production setting, this would be replaced with Clerk or NextAuth integrating OAuth2 providers.

## 8. AI Pipeline Design
1. **Ingestion:** Resume uploaded -> `pdfplumber` extracts raw text.
2. **Structuring (Optional MVP):** Raw text passed to Gemini to extract JSON (Name, Email, Skills) to populate relational DB.
3. **Vectorization:** Cleaned text chunk is passed to `all-MiniLM-L6-v2`. Returns a 384-dim float array.
4. **Indexing:** Array is added to the FAISS `IndexFlatIP` (Inner Product / Cosine Similarity).

## 9. Prompt Engineering Strategy for Gemini
We will use **Few-Shot Prompting** and **System Personas**.
*System Prompt:* "You are an elite, highly analytical executive recruiter. Your goal is to explain why Candidate X is a match for Job Y."
*Input:* JD Text + Candidate Resume Text + Semantic Score.
*Output Format Requirement:* We will force JSON output (using structured output modes or JSON mode) containing:
```json
{
  "summary": "...",
  "key_strengths": ["..."],
  "skill_gaps": ["..."],
  "hidden_talent_justification": "..."
}
```

## 10. Embedding and FAISS Workflow
- Model: `sentence-transformers/all-MiniLM-L6-v2`.
- FAISS Index: `IndexIDMap` over `IndexFlatIP`.
- Normalization: Vectors will be L2-normalized before insertion to ensure Inner Product equates to Cosine Similarity.
- Mapping: FAISS internal IDs (integers) will be mapped to Database `candidate_id` (UUIDs mapped to int via a hash or separate lookup table).

## 11. Ranking Algorithm Design
The final score is a weighted composite:
- **Semantic Score ($S_s$):** Cosine similarity from FAISS (Weight: 75%).
- **Heuristic Score ($S_h$):** Exact keyword overlap percentage from extracted skills (Weight: 25%).
- **Final Score =** $(0.75 \times S_s) + (0.25 \times S_h)$.

## 12. Explainability Engine Design
Triggered lazily (on-demand) when a recruiter expands a candidate card to save tokens and latency. It passes the JD and Resume to Gemini, requesting the structured JSON prompt defined in Section 9.

## 13. Hidden Talent Algorithm Design
A candidate is flagged as a "Hidden Gem" if:
1. **$S_s$ (Semantic Score) > 0.82** (High contextual match).
2. **$S_h$ (Heuristic Score) < 0.40** (Low exact keyword match).
*Logic:* They don't have the exact buzzwords, but their experience semantically aligns perfectly with the job requirements.

## 14. Frontend Page Specifications
- **`/` (Dashboard):** Lists active jobs with basic metrics (e.g., "45 candidates analyzed").
- **`/jobs/new`:** Form to paste JD or upload JD file.
- **`/jobs/[id]`:** The core workspace. Shows JD summary on the left, ranked candidate feed on the right.
- **`/candidates/[id]`:** Deep dive into a specific resume, highlighting matched sections.

## 15. Component Hierarchy
```text
<JobWorkspace>
  <JDContextPanel />
  <CandidateDiscoveryFeed>
    <CandidateCard hiddenGem={true}>
      <MatchScoreRing score={88} />
      <HiddenGemBadge />
      <ExpandableExplainabilityPanel />
    </CandidateCard>
  </CandidateDiscoveryFeed>
</JobWorkspace>
```

## 16. State Management Strategy
- **Server State:** `React Query` will handle fetching, caching, and invalidating candidate lists and job details.
- **Client State:** React `useState` for UI toggles (e.g., opening the explainability accordion, sorting/filtering the list). No Redux/Zustand is needed for this scope to keep it simple.

## 17. Error Handling Strategy
- **Backend:** Custom FastAPI Exception Handlers returning standard JSON `{ "error": "code", "message": "human readable" }`.
- **Frontend:** React Error Boundaries for catastrophic UI failures. `React Hot Toast` for transient API errors (e.g., "Failed to generate AI explanation").

## 18. Security Considerations
- **CORS:** Restrict FastAPI CORS to the Next.js frontend origin.
- **File Uploads:** Strict MIME type checking (only PDF/DOCX) and file size limits (e.g., max 5MB).
- **Prompt Injection:** Sanitize user-provided resume text before passing to Gemini to prevent LLM manipulation.

## 19. Testing Strategy
- **Backend:** `pytest` for unit testing the scoring algorithm, FAISS wrapper, and API endpoints (using FastAPI `TestClient`).
- **Frontend:** `Vitest` for utility functions. Manual QA for UI UX for the hackathon.
- **AI Output:** Golden dataset evaluation (run 5 known good matches and verify semantic scores remain > 0.8).

## 20. Deployment Architecture
- **Frontend:** Deployed to Vercel (seamless Next.js integration).
- **Backend:** Deployed to Render or Railway (Dockerized FastAPI).
- **Database:** SQLite (local/ephemeral) or Render PostgreSQL for persistence.

## 21. Development Phases with Acceptance Criteria
- **Phase 1: Backend Foundation.** *AC:* FastAPI runs, DB migrations succeed, Swagger UI is accessible.
- **Phase 2: Ingestion & AI Core.** *AC:* Resumes upload successfully, text is extracted, embeddings are generated and stored in FAISS.
- **Phase 3: Matching & APIs.** *AC:* `/api/discovery/match` returns a correctly ranked list of mock candidates.
- **Phase 4: Frontend UI.** *AC:* Next.js app consumes the API and displays the ranked list beautifully.
- **Phase 5: Explainability & Polish.** *AC:* Clicking a candidate generates and displays the Gemini explanation. Hidden gems are flagged.

## 22. Risks and Mitigation
- **Risk:** Gemini API rate limits during the live demo.
  - *Mitigation:* Cache explanation results in the `matches` database table. Only call Gemini once per job-candidate pair.
- **Risk:** PDF Parsing failures on complex formatting.
  - *Mitigation:* Use robust libraries (`pdfplumber` + fallback to `PyPDF2`), and gracefully handle unparseable documents by informing the user.

## 23. Open Technical Decisions
1. **FAISS Persistence:** For the MVP, do we keep FAISS entirely in-memory and rebuild it on server restart, or persist the `.index` file to disk? *(Recommendation: Persist to disk (`index.faiss`) to save ingestion time across reboots).*
2. **ID Mapping:** FAISS requires integer IDs (int64), but our DB uses UUIDs. We need to implement an integer-to-UUID dictionary map in the backend.

*Document Version: 1.0*
*Status: Approved Technical Design Specification*
