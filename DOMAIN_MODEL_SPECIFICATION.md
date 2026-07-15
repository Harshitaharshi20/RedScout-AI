# Domain Model Specification (DMS) - Version 1
**Project:** RedScout AI
**Role:** Source of truth for business domain and SQLAlchemy schema generation.

---

## 1. User
**Purpose:** Represents an identity capable of authenticating into the system.
**Business Responsibility:** Manages credentials and base profile data.
**Business Rules:** A user must have a unique email. Passwords must be hashed.
**Attributes:**
- `id` (UUID, Required): Primary Key.
- `email` (String, Required): Unique identifier, validated as email format.
- `hashed_password` (String, Required): Bcrypt hash.
- `is_active` (Boolean, Required): For soft bans/deactivation.
**Relationships:** 
- *One-to-One* with `Recruiter`.
**Lifecycle:** Created on registration. Soft-deleted on account closure.
**Ownership:** Authentication Context.
**Future Extensions:** OAuth SSO, Role-Based Access Control (RBAC).
**Constraints:** Unique constraint on `email`.
**AI Interaction:** None directly.
**Security:** User can read/update own profile. Admin can delete.

---

## 2. Recruiter
**Purpose:** Represents a hiring professional using the platform.
**Business Responsibility:** Creates jobs, reviews matches, and provides feedback.
**Business Rules:** Must belong to an Organization.
**Attributes:**
- `id` (UUID, Required): PK.
- `user_id` (UUID, Required): FK to User.
- `organization_id` (UUID, Required): FK to Organization.
- `first_name`, `last_name` (String, Required): Personal identification.
**Relationships:**
- *One-to-One* with `User`.
- *Many-to-One* with `Organization`.
- *One-to-Many* with `Job`.
**Lifecycle:** Created after User onboarding.
**Ownership:** Recruitment Context.
**Future Extensions:** Recruiter tiers (Admin vs standard).
**Constraints:** `user_id` unique.
**AI Interaction:** The AI Copilot tailors language based on Recruiter profile.
**Security:** Only the mapped User can act as this Recruiter.

---

## 3. Organization
**Purpose:** The company or agency conducting the hiring.
**Business Responsibility:** Groups recruiters and isolates candidate data (multi-tenancy).
**Business Rules:** Organizations cannot see each other's candidates.
**Attributes:**
- `id` (UUID, Required): PK.
- `name` (String, Required): Company name.
- `domain` (String, Optional): Corporate email domain for auto-joining.
**Relationships:**
- *One-to-Many* with `Recruiter`.
- *One-to-Many* with `Job`.
**Lifecycle:** Created during first recruiter signup.
**Ownership:** Administration Context.
**Future Extensions:** Billing, Subscription plans, Custom AI branding.
**Constraints:** Unique constraint on `name`.
**AI Interaction:** None directly.
**Security:** Admins can update.

---

## 4. Job
**Purpose:** A requisition or open role to be filled.
**Business Responsibility:** Acts as the anchor query for semantic matching.
**Business Rules:** A job must have a title and a description.
**Attributes:**
- `id` (UUID, Required): PK.
- `recruiter_id` (UUID, Required): Creator of the job.
- `title` (String, Required): Job title.
- `description_raw` (Text, Required): Original JD text.
- `extracted_skills` (JSON, Optional): AI-parsed required skills.
- `status` (Enum: OPEN, CLOSED, DRAFT, Required): Job state.
**Relationships:**
- *Many-to-One* with `Recruiter`.
- *One-to-Many* with `CandidateMatch`.
- *One-to-One* with `Embedding` (representing the JD).
**Lifecycle:** Created by Recruiter -> Parsed by AI -> Open for matching -> Closed.
**Ownership:** Recruitment Context.
**Future Extensions:** Salary bands, location requirements.
**Constraints:** Must belong to a valid recruiter.
**AI Interaction:** AI extracts skills from `description_raw`. AI generates embeddings.
**Security:** Recruiter/Org owns the job.

---

## 5. Candidate
**Purpose:** An individual applying for or being sourced for a role.
**Business Responsibility:** The central entity being analyzed and ranked.
**Business Rules:** Candidates are grouped by Organization to prevent cross-pollination.
**Attributes:**
- `id` (UUID, Required): PK.
- `organization_id` (UUID, Required): Tenancy boundary.
- `name` (String, Required): Full name.
- `email` (String, Optional): Contact info.
- `structured_profile` (JSON, Required): Aggregate of AI-extracted data.
**Relationships:**
- *One-to-Many* with `Resume`.
- *One-to-One* with `Embedding`.
- *One-to-Many* with `CandidateMatch`.
**Lifecycle:** Created automatically when a Resume is uploaded.
**Ownership:** Recruitment Context.
**Future Extensions:** Candidate portal login.
**Constraints:** Bound to Organization.
**AI Interaction:** AI generates the `structured_profile`.
**Security:** Visible only to the owning Organization.

---

## 6. Resume
**Purpose:** The physical document uploaded for a candidate.
**Business Responsibility:** Source material for AI extraction.
**Business Rules:** Must be PDF or DOCX.
**Attributes:**
- `id` (UUID, Required): PK.
- `candidate_id` (UUID, Required): FK to Candidate.
- `file_url` (String, Required): Storage path.
- `raw_text` (Text, Optional): Extracted OCR text.
**Relationships:**
- *Many-to-One* with `Candidate`.
**Lifecycle:** Uploaded -> Text Extracted -> AI Parsed -> Retained for audit.
**Ownership:** Recruitment Context.
**Future Extensions:** Support for multiple resumes per candidate over time.
**Constraints:** Max file size.
**AI Interaction:** AI consumes `raw_text` to extract entities.
**Security:** Highly sensitive. Protected by signed URLs.

---

## 7. Skill (Value Object/JSON Entity)
**Purpose:** Represents a specific capability (e.g., "Python", "React").
**Business Responsibility:** Exact keyword matching and semantic context.
**Business Rules:** Skills have an associated proficiency or years of experience if available.
**Attributes:** `name` (String), `years_experience` (Integer, Optional).
**Ownership:** AI Intelligence Context.

---

## 8. Project (Value Object/JSON Entity)
**Purpose:** Work history item demonstrating skills.
**Attributes:** `title`, `description`, `technologies`.
**Ownership:** AI Intelligence Context.

---

## 9. Education (Value Object/JSON Entity)
**Purpose:** Academic history.
**Attributes:** `institution`, `degree`, `year`.
**Ownership:** AI Intelligence Context.

---

## 10. Experience (Value Object/JSON Entity)
**Purpose:** Employment history.
**Attributes:** `company`, `role`, `duration_months`.
**Ownership:** AI Intelligence Context.

*(Note: Entities 7-10 are structured as Value Objects embedded in `structured_profile` JSON for MVP speed, as advised in the Engineering Review).*

---

## 11. Embedding
**Purpose:** Mathematical representation of text for FAISS semantic search.
**Business Responsibility:** Enables meaning-based matching rather than keyword matching.
**Business Rules:** Embeddings must match the dimensionality of the chosen model.
**Attributes:**
- `id` (UUID, Required): PK.
- `target_type` (Enum: JOB, CANDIDATE, Required): What this embeds.
- `target_id` (UUID, Required): Associated record.
- `vector_data` (Array[Float], Required): The high-dimensional embedding.
**Relationships:** Polymorphic relationship to `Job` or `Candidate`.
**Lifecycle:** Generated async after JD creation or Resume upload.
**Ownership:** AI Intelligence Context.
**Future Extensions:** Versioning embeddings if the AI model changes.
**Constraints:** Vector length validation.
**AI Interaction:** Exclusively generated by AI.
**Security:** Internal system use only.

---

## 12. CandidateMatch
**Purpose:** The intersection of a Job and a Candidate.
**Business Responsibility:** Stores the result of the Ranking Engine.
**Business Rules:** A candidate can only match a specific job once.
**Attributes:**
- `id` (UUID, Required): PK.
- `job_id` (UUID, Required): FK to Job.
- `candidate_id` (UUID, Required): FK to Candidate.
- `overall_score` (Float, Required): 0-100 fit score.
- `status` (Enum: NEW, SHORTLISTED, REJECTED, Required): Workflow state.
**Relationships:**
- *Many-to-One* with `Job`.
- *Many-to-One* with `Candidate`.
- *One-to-One* with `Explanation`.
**Lifecycle:** Created by Matching Engine. Updated by Recruiter.
**Ownership:** Recruitment Context.
**Future Extensions:** Automated rejection triggers.
**Constraints:** Unique constraint `(job_id, candidate_id)`.
**AI Interaction:** Trigger point for generating Explanations.
**Security:** Recruiter visibility.

---

## 13. Ranking (Embedded in CandidateMatch)
**Purpose:** Detailed breakdown of the `overall_score`.
**Attributes:** `semantic_score`, `experience_score`, `skill_match_score`.

---

## 14. Explanation
**Purpose:** LLM-generated human-readable text justifying a match.
**Business Responsibility:** Builds recruiter trust in the AI output.
**Business Rules:** Must highlight pros and cons.
**Attributes:**
- `id` (UUID, Required): PK.
- `match_id` (UUID, Required): FK to CandidateMatch.
- `strengths` (Text, Required): Why they fit.
- `weaknesses` (Text, Required): Missing requirements.
**Relationships:** *One-to-One* with `CandidateMatch`.
**Lifecycle:** Generated lazily on demand.
**Ownership:** AI Intelligence Context.
**Constraints:** Tied to a match.
**AI Interaction:** Generated strictly by Gemini.

---

## 15. HiddenTalentRecommendation (Flag on CandidateMatch)
**Purpose:** Highlights candidates who missed strict filters but are semantically brilliant.
**Attributes:** `is_hidden_talent` (Boolean), `adjacent_skills_found` (JSON).

---

## 16. InterviewRecommendation (Embedded in Explanation)
**Purpose:** AI-suggested questions based on candidate weaknesses.
**Attributes:** `suggested_questions` (List of Strings).

---

## 17. RecruiterFeedback
**Purpose:** Feedback from the recruiter on the AI's accuracy.
**Business Responsibility:** Used to fine-tune future models or prompt weights.
**Business Rules:** Must be tied to a Match.
**Attributes:**
- `id` (UUID, Required): PK.
- `match_id` (UUID, Required): FK.
- `is_accurate` (Boolean, Required): Thumbs up/down.
- `comment` (Text, Optional): Qualitative feedback.
**Ownership:** Analytics Context.

---

## 18. AnalyticsSnapshot
**Purpose:** Time-series metric aggregation.
**Attributes:** `date`, `organization_id`, `total_resumes_parsed`, `total_matches_made`.
**Ownership:** Analytics Context.

---

## 19. AuditLog
**Purpose:** Security and action tracing.
**Attributes:** `user_id`, `action`, `resource`, `timestamp`.
**Ownership:** Administration Context.

---

## 20. SystemConfiguration
**Purpose:** Global app state (e.g., "AI Matching Enabled").
**Attributes:** `key`, `value`.
**Ownership:** Administration Context.

---
---

## Entity Relationship Diagram (Text)

```text
Organization (1) ---> (M) Recruiter
                        |
                        | (1)
                        v
                      User

Recruiter (1) ------> (M) Job
                           | (1)
                           v
                     Embedding (JD)

Candidate (1) ------> (M) Resume
   |
   | (1)
   v
Embedding (Candidate)

Job (1) <-----------> (M) CandidateMatch (M) <-----------> (1) Candidate
                               |
                               | (1)
                               v
                          Explanation
                               |
                               | (1)
                               v
                       RecruiterFeedback
```

---

## Aggregate Roots
In Domain-Driven Design, Aggregate Roots are the entry points for data modification:
1. **User/Recruiter**: Manages identity and org boundaries.
2. **Job**: Manages the requisition and its matches.
3. **Candidate**: Manages the resume, parsed profile, and embeddings.

---

## Bounded Contexts
- **Authentication**: `User`, `SystemConfiguration`, `AuditLog`.
- **Recruitment**: `Organization`, `Recruiter`, `Job`, `Candidate`, `Resume`, `CandidateMatch`.
- **AI Intelligence**: `Embedding`, `Explanation` (and Value Objects: Skill, Education).
- **Analytics**: `RecruiterFeedback`, `AnalyticsSnapshot`.

---

## Value Objects
To simplify the MVP Database, the following are treated as immutable JSON Value Objects rather than full relational tables:
- `Address`
- `SkillProfile` (Array of Skills + Experience)
- `EducationHistory`
- `MatchScoreBreakdown` (Ranking details)
- `InterviewGuide` (InterviewRecommendations)

---

## Domain Events
- `ResumeUploadedEvent`: Triggers PDF extraction.
- `ResumeParsedEvent`: Triggers Embedding generation.
- `JobCreatedEvent`: Triggers JD Parsing and Embedding generation.
- `EmbeddingGeneratedEvent`: Updates FAISS index.
- `MatchScoreCalculatedEvent`: Triggers Explanation generation (lazy).

---

## Ubiquitous Language
- **JD (Job Description)**: The raw text defining a role.
- **Structured Profile**: The standardized JSON output produced by the LLM after reading a Resume or JD.
- **Match**: A scored pairing of a Candidate and a Job.
- **Hidden Gem**: A candidate with a high semantic score but missing hard filters.
- **Explanation**: The LLM-generated text describing why a Match is valid.

---

## Engineering Review
**Risk of Over-Engineering:** Building 20 distinct relational tables for an MVP hackathon is a guaranteed path to failure due to SQLAlchemy mapping fatigue, migration complexity, and complex JOIN queries.
**Simplifications Recommended & Applied:**
1. **Collapse Sub-Entities**: `Skill`, `Project`, `Education`, `Experience` MUST be JSONB/JSON columns inside the `Candidate` table (`structured_profile`). Do not create tables for these.
2. **Collapse AI Outputs**: `Ranking`, `HiddenTalentRecommendation`, and `InterviewRecommendation` should be integrated as JSON or columns on the `CandidateMatch` and `Explanation` tables.
3. **Defer Analytics**: `AnalyticsSnapshot` and `AuditLog` can be skipped for the initial Hackathon MVP if time runs short, relying on simple SQL `COUNT()` aggregations instead.

---

## Hackathon Review
- **Scope Size**: Highly ambitious. Compressing the domain into JSON value objects (as suggested above) is critical to finishing on time.
- **Missing AI Entities**: The domain correctly isolates `Embedding` and `Explanation` to ensure slow LLM/Vector tasks do not block standard CRUD operations.
- **Recruiter Workflow**: Adequately covered by `CandidateMatch` statuses (NEW -> SHORTLISTED).

---
**Status:** Awaiting Technical Lead Review before proceeding to SQLAlchemy ORM Generation.
