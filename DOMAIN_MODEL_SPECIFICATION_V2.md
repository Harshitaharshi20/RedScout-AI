# Domain Model Specification (DMS) - Version 2
**Project:** RedScout AI
**Role:** Final Source of Truth for Architecture and SQLAlchemy ORM Generation

---

## 1. Final Entity List

### 1.1 Organization (Aggregate Root)
**MVP Classification:** Core MVP
**Purpose:** Top-level tenant boundary for the platform.
**Business Responsibility:** Owns Users, Jobs, and Candidates.
**Attributes:**
- `id` (UUID, Required)
- `name` (String, Required)
- `domain` (String, Optional)
**Lifecycle:** Created during tenant onboarding.
**Security/Tenancy:** Strict tenant isolation. All major queries must filter by `organization_id`.

### 1.2 User (Role-Based)
**MVP Classification:** Core MVP
**Purpose:** Represents an authenticating individual.
**Business Responsibility:** Replaces the V1 `Recruiter` entity to remove unnecessary JOIN overhead. Handles both auth and profile details.
**Attributes:**
- `id` (UUID, Required)
- `organization_id` (UUID, Required): FK to Organization.
- `email` (String, Required)
- `hashed_password` (String, Required)
- `role` (Enum: ADMIN, RECRUITER, Required)
- `first_name`, `last_name` (String, Required)
- `is_active` (Boolean, Required)
**Lifecycle:** Created by Organization Admin or auto-registration.
**Security:** Managed via JWT tokens.

### 1.3 Job
**MVP Classification:** Core MVP
**Purpose:** A requisition to be filled.
**Attributes:**
- `id` (UUID, Required)
- `organization_id` (UUID, Required)
- `created_by_id` (UUID, Required): FK to User.
- `title` (String, Required)
- `description_raw` (Text, Required)
- `structured_requirements` (JSON, Optional): AI-extracted requirements.
- `status` (Enum: DRAFT, PARSING, OPEN, CLOSED, Required)
**Lifecycle:** Draft -> AIProcessingJob (Parsing) -> Open -> Closed.
**AI Interaction:** JD is parsed into structured JSON and embedded.

### 1.4 Resume
**MVP Classification:** Core MVP
**Purpose:** The physical document uploaded, acting as the starting point of the Candidate flow.
**Attributes:**
- `id` (UUID, Required)
- `organization_id` (UUID, Required)
- `file_url` (String, Required)
- `raw_text` (Text, Optional): OCR/Extraction output.
- `status` (Enum: UPLOADED, PARSING, PROCESSED, FAILED)
**Lifecycle:** Uploaded -> Extracted -> AIProcessingJob (Parsing) -> Generates Candidate.

### 1.5 Candidate
**MVP Classification:** Core MVP
**Purpose:** A structured representation of human capital.
**Attributes:**
- `id` (UUID, Required)
- `organization_id` (UUID, Required)
- `resume_id` (UUID, Required): FK to Resume.
- `name` (String, Required)
- `email` (String, Optional)
- `structured_profile` (JSON, Required): Extracted skills, experience, education, projects.
**Lifecycle:** Generated automatically *after* Resume is parsed by the AI pipeline.

### 1.6 AIProcessingJob
**MVP Classification:** Core MVP
**Purpose:** Tracks long-running, asynchronous AI operations to prevent timeouts and provide frontend polling.
**Attributes:**
- `id` (UUID, Required)
- `job_type` (Enum: RESUME_PARSING, JD_PARSING, EMBEDDING_GEN, MATCH_SCORING, Required)
- `target_type` (String, Required): e.g., 'Resume', 'Job'
- `target_id` (UUID, Required)
- `status` (Enum: PENDING, IN_PROGRESS, COMPLETED, FAILED, Required)
- `error_message` (Text, Optional)
- `retry_count` (Integer, Required)
- `started_at`, `completed_at` (DateTime, Optional)

### 1.7 EmbeddingMetadata
**MVP Classification:** Core MVP
**Purpose:** Bridges PostgreSQL and FAISS. Vectors do not belong in standard RDBMS tables due to memory overhead and lack of index optimization in basic Postgres.
**Attributes:**
- `id` (UUID, Required)
- `target_type` (Enum: JOB, CANDIDATE, Required)
- `target_id` (UUID, Required)
- `faiss_index_id` (String, Required): Identifier bridging to the FAISS vector store.
- `model_version` (String, Required): Tracks which embedding model generated the vector.

### 1.8 CandidateMatch
**MVP Classification:** Core MVP
**Purpose:** Rich, multi-dimensional scoring matrix intersecting a Candidate and a Job.
**Attributes:**
- `id` (UUID, Required)
- `job_id` (UUID, Required)
- `candidate_id` (UUID, Required)
- `semantic_score` (Float): FAISS cosine similarity score.
- `skill_match_score` (Float): LLM hard-skill overlap.
- `experience_score` (Float): LLM tenure alignment.
- `project_score` (Float): Portfolio alignment.
- `education_score` (Float): Academic alignment.
- `confidence_score` (Float): AI's certainty in its own ranking.
- `overall_score` (Float, Required): Weighted aggregate.
- `reasoning_summary` (String): 1-sentence quick explanation.
- `ranking_version` (String): Tracks model updates.
- `hidden_talent_profile` (JSON, Optional): See Value Objects.
- `status` (Enum: NEW, REVIEWED, SHORTLISTED, REJECTED)

### 1.9 Explanation
**MVP Classification:** Core MVP
**Purpose:** Deep-dive generative justification for a match.
**Attributes:**
- `id` (UUID, Required)
- `match_id` (UUID, Required)
- `summary` (Text)
- `strengths` (JSON/Array)
- `weaknesses` (JSON/Array)
- `missing_skills` (JSON/Array)
- `transferable_skills` (JSON/Array)
- `learning_potential` (String)
- `confidence_reasoning` (Text)
- `interview_focus_areas` (JSON/Array)

### 1.10 RecruiterFeedback
**MVP Classification:** Future MVP
**Purpose:** Thumbs up/down feedback on a match for RLHF (Reinforcement Learning).

### 1.11 RecruiterPreferenceProfile
**MVP Classification:** Future Enterprise
**Purpose:** Learns recruiter behavior over time (e.g., preference for Ivy League, or preference for start-up experience) to dynamically bias the ranking engine.

### 1.12 AnalyticsSnapshot & AuditLog
**MVP Classification:** Future Enterprise
**Purpose:** Time-series metrics and compliance logging. Scoped out of MVP to maintain velocity.

---

## 2. Updated Relationships

```text
Organization (1) ---> (M) User (Role: RECRUITER, ADMIN)
Organization (1) ---> (M) Job
Organization (1) ---> (M) Resume
Organization (1) ---> (M) Candidate

User (1) ---> (M) Job (Creator)

Resume (1) ---> (1) AIProcessingJob (Parsing) ---> (1) Candidate

Job (1) ---> (1) AIProcessingJob (Parsing)
Job (1) ---> (1) EmbeddingMetadata

Candidate (1) ---> (1) EmbeddingMetadata

Job (1) <---> (M) CandidateMatch (M) <---> (1) Candidate
                         |
                         | (1)
                         v
                    Explanation
```

---

## 3. Updated Aggregate Roots
**Primary Aggregate Root: Organization**
Everything belongs to the Organization. Tenant isolation is achieved by enforcing `organization_id` on all top-level operations. If an Organization is deleted, all Users, Jobs, Candidates, Resumes, and Matches must cascade delete.

---

## 4. Updated Bounded Contexts
1. **Core Platform:** Organization, User.
2. **Workflow & Tenancy:** Job, Resume, Candidate, CandidateMatch.
3. **AI Intelligence Engine:** AIProcessingJob, EmbeddingMetadata, Explanation.

---

## 5. Updated Domain Events
- `ResumeUploaded`: Triggers `AIProcessingJob(RESUME_PARSING)`.
- `ResumeParsingCompleted`: Extracts JSON, creates `Candidate` record, triggers `AIProcessingJob(EMBEDDING_GEN)`.
- `JobCreated`: Triggers `AIProcessingJob(JD_PARSING)`.
- `JobParsingCompleted`: Extracts JSON, triggers `AIProcessingJob(EMBEDDING_GEN)`.
- `EmbeddingGenerated`: Syncs vectors to FAISS, saves `EmbeddingMetadata` to Postgres, triggers `AIProcessingJob(MATCH_SCORING)`.

---

## 6. Updated Value Objects
To prevent relational explosion, the following are handled as JSONB columns:
- **HiddenTalentProfile** (Stored in `CandidateMatch.hidden_talent_profile`):
  - `hidden_talent_score` (Float)
  - `reasons` (List[String])
  - `adjacent_skills` (List[String])
  - `growth_potential` (String)
  - `risk_level` (Enum: LOW, MED, HIGH)
- **CandidateProfile** (Stored in `Candidate.structured_profile`): Contains Arrays of `Skill`, `Experience`, `Education`.
- **MatchScoringMatrix**: Handled natively via columns on `CandidateMatch`.

---

## 7. Updated Ubiquitous Language
- **AI Processing Job**: A discrete unit of background work executed by the AI pipeline.
- **Embedding Metadata**: The relational link pointing to a physical vector inside FAISS.
- **Candidate Flow**: `Resume -> AI Parse -> Profile -> Candidate`. The candidate does not exist until the AI understands the resume.
- **Hidden Talent**: A candidate with low keyword overlap but extreme semantic/transferable skill overlap.

---

## 8. Implementation Recommendations
- **Async Processing**: Implement `AIProcessingJob` polling or WebSockets on the frontend so the user sees real-time AI progression (e.g., "Extracting text..." -> "Understanding skills..." -> "Generating candidate...").
- **JSONB in SQLAlchemy**: Use SQLAlchemy's `JSONB` dialect for Postgres to allow deep querying of `structured_profile` and `hidden_talent_profile` in the future.
- **FAISS Synchronization**: Embeddings should be appended to FAISS locally/remotely, and only the generated ID (`faiss_index_id`) is written to `EmbeddingMetadata`.

---

## 9. Migration Notes from Version 1
1. **Recruiter Entity Removed**: Merged into `User` with a `role` Enum. This eliminates a highly redundant 1-to-1 table join.
2. **Postgres Vectors Removed**: Moved physical arrays out of PostgreSQL into a dedicated vector store (FAISS), tracking only the `EmbeddingMetadata`. This saves immense RAM on the Postgres server.
3. **Candidate Flow Flipped**: Candidate is now downstream of Resume. You cannot manually create a candidate; they are purely the output of AI parsing a document.
4. **Rich Scoring Enforced**: `CandidateMatch` is no longer a generic integer score, but a deeply detailed matrix (Semantic, Skill, Experience, etc.).
5. **AI Processing Tracked**: Added `AIProcessingJob` to bring visibility to long-running generative tasks.

---

## 10. Final Engineering Review
**Scalability & Performance:** 
By ripping heavy vector arrays out of Postgres and moving to `EmbeddingMetadata`, database I/O will remain lightning fast. Replacing synchronous LLM calls with `AIProcessingJob` state machines guarantees the FastAPI server will never block or timeout under heavy loads.
**Simplicity:**
Merging Recruiter into User and dropping Analytics/Audit entities allows the MVP to focus purely on the "wow factor" of Intelligent Discovery.

---

## 11. Final Hackathon Review
**Velocity Optimized:** This domain model is perfectly tuned for a 48/72-hour execution. It is lean enough to build quickly, but architecturally sound enough to present as a "Production-Quality System."
**AI Demonstration:** The introduction of the rich `CandidateMatch` breakdown, deep `Explanation` entity, and `HiddenTalentProfile` provides massive UI flexibility to blow the judges away with AI depth.

---

## 12. Implementation Readiness Checklist
- [x] Aggregate Roots isolated (Organization).
- [x] Tenant boundaries defined.
- [x] AI pipeline made async-friendly (`AIProcessingJob`).
- [x] Vector storage cleanly decoupled from RDBMS.
- [x] Relational explosion prevented (Heavy use of JSONB Value Objects).

**The Domain Model is LOCKED and READY for SQLAlchemy ORM Generation.**
