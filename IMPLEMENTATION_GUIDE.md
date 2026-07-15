# RedScout AI - Implementation Guide
\n------------------------------------------------------------
Phase 1: Repository Finalization
------------------------------------------------------------
Objective
Initialize the monorepo structure with standard configuration files.
------------------------------------------------------------
Business Goal
Why does this phase exist?
To establish a uniform and error-free environment for all developers.

How does it contribute to the final product?
It ensures code quality and prevents merge conflicts due to formatting, enabling faster development.
------------------------------------------------------------
Scope
Exactly what is included.
Git initialization, .gitignore, Prettier/ESLint for frontend, Ruff/Black for backend, pre-commit hooks.

Exactly what is NOT included.
Writing any application logic or building servers.
------------------------------------------------------------
Dependencies
None
------------------------------------------------------------
Files Allowed
.gitignore, .editorconfig, package.json, pyproject.toml, .pre-commit-config.yaml, README.md
------------------------------------------------------------
Files Protected
None
------------------------------------------------------------
Deliverables
A fully configured repository ready for code.
------------------------------------------------------------
Implementation Order
1.\nInitialize Git repository.\n2.\nCreate .gitignore for Node and Python.\n3.\nSet up styling tools for frontend.\n4.\nSet up styling tools for backend.\n5.\nConfigure pre-commit hooks.\n6.\nWrite initial README instructions.
------------------------------------------------------------
Coding Standards
Use standardized config files without local deviations. All config files must be committed.
------------------------------------------------------------
Acceptance Criteria
- [ ] Repository can be cloned.
- [ ] Linting scripts execute without errors.
- [ ] Pre-commit hooks successfully trigger on commit.
------------------------------------------------------------
Testing Checklist
Unit Tests: N/A
Integration Tests: N/A
Manual Tests: Clone repo, run lint manually, attempt a bad commit to verify hook.
API Tests: N/A
Frontend Tests: N/A
------------------------------------------------------------
Verification Checklist
- [ ] Reviewers verify that ignore files cover all OS/IDE generated files.
- [ ] Verify that CI/lint scripts are documented in README.
------------------------------------------------------------
Git Strategy
Recommended branch name.
chore/repo-finalization

Recommended commit message.
chore: setup repository and linting configurations

Recommended Pull Request title.
Chore: Repository Finalization
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Revert the commit or recreate the repository.
------------------------------------------------------------
Common Mistakes
Mistake: Forgetting OS-specific ignores (like .DS_Store). Fix: Use standard templates.
Mistake: Making pre-commit hooks too strict initially. Fix: Start with standard formatting.
------------------------------------------------------------
Estimated Complexity
Very Low
------------------------------------------------------------
Estimated Duration
4 hours
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 2: Backend Foundation
------------------------------------------------------------
Objective
Set up the core FastAPI server, dependency injection, and base routing.
------------------------------------------------------------
Business Goal
Why does this phase exist?
To provide a robust API layer for the frontend and AI services to interact with.

How does it contribute to the final product?
It acts as the central nervous system, routing requests to databases and ML models.
------------------------------------------------------------
Scope
Exactly what is included.
FastAPI init, CORS middleware, global exception handlers, health check endpoint, configuration management (Pydantic Settings).

Exactly what is NOT included.
Database connections, authentication, or business logic endpoints.
------------------------------------------------------------
Dependencies
Phase 1
------------------------------------------------------------
Files Allowed
backend/main.py, backend/core/config.py, backend/core/exceptions.py, backend/api/router.py
------------------------------------------------------------
Files Protected
Frontend directory, root config files.
------------------------------------------------------------
Deliverables
A running FastAPI server accessible on localhost with a /health endpoint.
------------------------------------------------------------
Implementation Order
1.\nCreate backend folder structure.\n2.\nImplement Pydantic Settings for env vars.\n3.\nInitialize FastAPI app in main.py.\n4.\nAdd CORS middleware.\n5.\nImplement global exception handlers.\n6.\nCreate /health endpoint.
------------------------------------------------------------
Coding Standards
Use FastAPI dependency injection. Keep routes thin and delegate logic to services. Use Pydantic v2 features.
------------------------------------------------------------
Acceptance Criteria
- [ ] Server starts without errors.
- [ ] /health returns 200 OK.
- [ ] Swagger UI is accessible at /docs.
------------------------------------------------------------
Testing Checklist
Unit Tests: Test /health endpoint response.
Integration Tests: N/A
Manual Tests: Hit /docs in browser.
API Tests: Curl /health.
Frontend Tests: N/A
------------------------------------------------------------
Verification Checklist
- [ ] Verify CORS is appropriately restricted (or open for dev).
- [ ] Verify environment variables are loaded securely.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/backend-foundation

Recommended commit message.
feat: initialize FastAPI backend and core configurations

Recommended Pull Request title.
Feat: Backend Foundation
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Revert branch to master and delete backend folder.
------------------------------------------------------------
Common Mistakes
Mistake: Hardcoding configuration. Fix: Use pydantic-settings and .env files.
Mistake: Fat routers. Fix: Keep routing separate from logic.
------------------------------------------------------------
Estimated Complexity
Low
------------------------------------------------------------
Estimated Duration
1 Day
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 3: Frontend Foundation
------------------------------------------------------------
Objective
Initialize the Next.js application with Tailwind CSS and global state.
------------------------------------------------------------
Business Goal
Why does this phase exist?
To provide the scaffolding for the recruiter user interface.

How does it contribute to the final product?
Delivers the platform where users will interact with the AI matching engine.
------------------------------------------------------------
Scope
Exactly what is included.
Next.js setup (App Router), Tailwind config, global layout, standard API client (Axios/Fetch with interceptors).

Exactly what is NOT included.
Authentication logic, actual UI components, dashboard pages.
------------------------------------------------------------
Dependencies
Phase 1
------------------------------------------------------------
Files Allowed
frontend/app/layout.tsx, frontend/app/page.tsx, frontend/tailwind.config.ts, frontend/lib/api.ts
------------------------------------------------------------
Files Protected
Backend directory.
------------------------------------------------------------
Deliverables
A running Next.js server with basic Tailwind styling and API client ready.
------------------------------------------------------------
Implementation Order
1.\nRun create-next-app.\n2.\nConfigure Tailwind theme (colors, fonts).\n3.\nCreate base RootLayout.\n4.\nImplement API client with base URL.\n5.\nCreate a basic landing/placeholder page.
------------------------------------------------------------
Coding Standards
Use Server Components by default. Use strict TypeScript. Avoid any types. Organize by feature.
------------------------------------------------------------
Acceptance Criteria
- [ ] Next.js dev server starts.
- [ ] Tailwind classes apply correctly.
- [ ] API client can make a test call.
------------------------------------------------------------
Testing Checklist
Unit Tests: Test API client interceptors.
Integration Tests: N/A
Manual Tests: Verify page renders in browser without console errors.
API Tests: N/A
Frontend Tests: Jest setup and basic render test.
------------------------------------------------------------
Verification Checklist
- [ ] Verify App Router structure is respected.
- [ ] Verify Tailwind config matches RedScout branding.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/frontend-foundation

Recommended commit message.
feat: initialize Next.js frontend and Tailwind

Recommended Pull Request title.
Feat: Frontend Foundation
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Delete frontend directory and revert commit.
------------------------------------------------------------
Common Mistakes
Mistake: Overusing Client Components. Fix: Default to Server Components, use \"use client\" only for interactivity.
------------------------------------------------------------
Estimated Complexity
Low
------------------------------------------------------------
Estimated Duration
1 Day
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 4: Database Layer
------------------------------------------------------------
Objective
Set up PostgreSQL connection, SQLAlchemy ORM, and Alembic migrations.
------------------------------------------------------------
Business Goal
Why does this phase exist?
To persistently store application data (users, jobs, candidates).

How does it contribute to the final product?
Acts as the primary source of truth for the system (excluding vector data).
------------------------------------------------------------
Scope
Exactly what is included.
SQLAlchemy async engine setup, Base model class, Alembic init, initial migration scripts.

Exactly what is NOT included.
Creating all business models (only Base and maybe a dummy/test model is included).
------------------------------------------------------------
Dependencies
Phase 2
------------------------------------------------------------
Files Allowed
backend/db/session.py, backend/db/base.py, backend/alembic.ini, backend/alembic/env.py
------------------------------------------------------------
Files Protected
Frontend directory, backend routing logic.
------------------------------------------------------------
Deliverables
Alembic configured and able to connect to the database to run migrations.
------------------------------------------------------------
Implementation Order
1.\nSetup async SQLAlchemy engine and sessionmaker.\n2.\nCreate declarative Base.\n3.\nInitialize Alembic.\n4.\nConfigure Alembic env.py to use async engine and Base metadata.\n5.\nGenerate an initial empty migration.\n6.\nRun upgrade head.
------------------------------------------------------------
Coding Standards
Use async SQLAlchemy strictly. Never use synchronous sessions. Name migrations descriptively.
------------------------------------------------------------
Acceptance Criteria
- [ ] Alembic upgrade head executes successfully.
- [ ] Database connection succeeds.
- [ ] Session dependency yields valid session.
------------------------------------------------------------
Testing Checklist
Unit Tests: Test DB connection utility.
Integration Tests: Spin up test DB and run migrations.
Manual Tests: Run alembic history.
API Tests: N/A
Frontend Tests: N/A
------------------------------------------------------------
Verification Checklist
- [ ] Verify DB credentials are not leaked.
- [ ] Verify async session context managers are used correctly.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/database-layer

Recommended commit message.
feat: setup SQLAlchemy and Alembic

Recommended Pull Request title.
Feat: Database Layer
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Drop database schema, revert branch.
------------------------------------------------------------
Common Mistakes
Mistake: Mixing sync and async SQLAlchemy. Fix: Ensure all engines and sessions are async.
Mistake: Forgetting to import models in Alembic env.py. Fix: Centralize model imports in base.py.
------------------------------------------------------------
Estimated Complexity
Medium
------------------------------------------------------------
Estimated Duration
1 Day
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 5: Authentication
------------------------------------------------------------
Objective
Implement user authentication using JWT for both backend and frontend.
------------------------------------------------------------
Business Goal
Why does this phase exist?
To secure the application and ensure only authorized recruiters can access candidate data.

How does it contribute to the final product?
Secures all subsequent APIs and provides user context to the system.
------------------------------------------------------------
Scope
Exactly what is included.
User DB model, hashing passwords, JWT generation/validation, login/register endpoints, frontend auth context/provider, protected routes.

Exactly what is NOT included.
Role-based access control (RBAC) if not needed for MVP, OAuth integrations.
------------------------------------------------------------
Dependencies
Phase 3, Phase 4
------------------------------------------------------------
Files Allowed
backend/models/user.py, backend/api/auth.py, backend/core/security.py, frontend/context/AuthContext.tsx, frontend/middleware.ts
------------------------------------------------------------
Files Protected
Core configuration files, Alembic configuration.
------------------------------------------------------------
Deliverables
A secure login system where users can register, login, and access protected pages.
------------------------------------------------------------
Implementation Order
1.\nCreate User DB model and migration.\n2.\nImplement password hashing (passlib/bcrypt).\n3.\nImplement JWT token generation and validation.\n4.\nCreate POST /register and POST /login endpoints.\n5.\nCreate FastAPI Depends for current_user.\n6.\nCreate frontend AuthContext to store token.\n7.\nImplement frontend login/register forms.\n8.\nAdd Next.js middleware to protect routes.
------------------------------------------------------------
Coding Standards
Never log passwords. Store tokens securely (HttpOnly cookies preferred, or memory/localstorage based on standard). Use Pydantic for request validation.
------------------------------------------------------------
Acceptance Criteria
- [ ] User can register.
- [ ] User can login and receive JWT.
- [ ] Protected API endpoints reject requests without token.
- [ ] Frontend redirects unauthenticated users to login.
------------------------------------------------------------
Testing Checklist
Unit Tests: JWT signing/verification, password hashing.
Integration Tests: Register -> Login -> Fetch Protected Route flow.
Manual Tests: Test login forms and logout functionality.
API Tests: Test 401 Unauthorized responses.
Frontend Tests: Form validation tests.
------------------------------------------------------------
Verification Checklist
- [ ] Verify JWT secret is secure.
- [ ] Verify passwords are hashed before DB insertion.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/authentication

Recommended commit message.
feat: implement JWT authentication end-to-end

Recommended Pull Request title.
Feat: Authentication
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Revert DB migrations, rollback frontend context and backend routes.
------------------------------------------------------------
Common Mistakes
Mistake: Storing secret keys in code. Fix: Always use env vars.
Mistake: Infinite redirect loops in frontend middleware. Fix: Ensure login route is explicitly excluded from middleware.
------------------------------------------------------------
Estimated Complexity
High
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 6: Recruiter Dashboard
------------------------------------------------------------
Objective
Create the main authenticated layout and dashboard view for recruiters.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Provides the primary workspace for users to manage their recruitment tasks.

How does it contribute to the final product?
It serves as the navigation hub for Jobs, Candidates, and Analytics.
------------------------------------------------------------
Scope
Exactly what is included.
Sidebar navigation, top header, dashboard layout, placeholder widgets for stats.

Exactly what is NOT included.
Real analytics data, detailed job/candidate tables.
------------------------------------------------------------
Dependencies
Phase 5
------------------------------------------------------------
Files Allowed
frontend/app/dashboard/*, frontend/components/layout/*
------------------------------------------------------------
Files Protected
Backend directories.
------------------------------------------------------------
Deliverables
A responsive, authenticated dashboard layout with navigation links.
------------------------------------------------------------
Implementation Order
1.\nCreate DashboardLayout component.\n2.\nImplement Sidebar with links to Jobs, Candidates, Analytics.\n3.\nImplement Header with user profile/logout.\n4.\nCreate blank pages for Jobs and Candidates to enable navigation.\n5.\nDesign and implement basic dashboard UI (welcome message, placeholder cards).
------------------------------------------------------------
Coding Standards
Use reusable layout components. Ensure responsiveness (mobile/tablet/desktop). Follow design system colors.
------------------------------------------------------------
Acceptance Criteria
- [ ] User sees dashboard after login.
- [ ] Sidebar navigation changes pages smoothly.
- [ ] Layout breaks down correctly on smaller screens.
------------------------------------------------------------
Testing Checklist
Unit Tests: Component rendering tests.
Integration Tests: Navigation routing tests.
Manual Tests: Click all links, resize browser window.
API Tests: N/A
Frontend Tests: Cypress/Playwright basic flow test.
------------------------------------------------------------
Verification Checklist
- [ ] Verify logout works correctly and clears state.
- [ ] Verify layout doesn't re-render unnecessarily on page change.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/recruiter-dashboard

Recommended commit message.
feat: implement main dashboard layout and navigation

Recommended Pull Request title.
Feat: Recruiter Dashboard
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Revert layout changes, remove dashboard routes.
------------------------------------------------------------
Common Mistakes
Mistake: Hardcoding active states in navigation. Fix: Use Next.js usePathname hook to determine active links.
------------------------------------------------------------
Estimated Complexity
Low
------------------------------------------------------------
Estimated Duration
1 Day
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 7: Job Management
------------------------------------------------------------
Objective
Implement end-to-end CRUD functionality for Job Descriptions (JDs).
------------------------------------------------------------
Business Goal
Why does this phase exist?
Recruiters need to define the roles they are hiring for before matching candidates.

How does it contribute to the final product?
Jobs act as the anchor for the entire AI matching process. A JD is required to query the candidate pool.
------------------------------------------------------------
Scope
Exactly what is included.
Job DB Model, Job CRUD API, Frontend Jobs List, Job Creation Form, Job Detail View.

Exactly what is NOT included.
AI extraction of JD skills (handled in Phase 10).
------------------------------------------------------------
Dependencies
Phase 6
------------------------------------------------------------
Files Allowed
backend/models/job.py, backend/api/jobs.py, frontend/app/dashboard/jobs/*
------------------------------------------------------------
Files Protected
Auth logic, DB base configs.
------------------------------------------------------------
Deliverables
Recruiters can create, view, edit, and delete job postings.
------------------------------------------------------------
Implementation Order
1.\nCreate Job DB Model and Alembic migration.\n2.\nCreate FastAPI CRUD endpoints for Jobs (GET, POST, PUT, DELETE).\n3.\nCreate Frontend API service for Jobs.\n4.\nImplement Jobs List page.\n5.\nImplement Job Creation form with validation.\n6.\nImplement Job Detail page.
------------------------------------------------------------
Coding Standards
Use Pydantic schemas for request/response. Validate form inputs on frontend and backend. Ensure users can only access their own jobs.
------------------------------------------------------------
Acceptance Criteria
- [ ] Job is saved to DB and visible in list.
- [ ] Validation errors show on form.
- [ ] Unauthorized users cannot edit others jobs.
------------------------------------------------------------
Testing Checklist
Unit Tests: Job schema validation.
Integration Tests: CRUD API flow.
Manual Tests: Fill form, submit, verify in list, delete.
API Tests: Test 403 for cross-user data access.
Frontend Tests: Form submission tests.
------------------------------------------------------------
Verification Checklist
- [ ] Verify user_id foreign key is strictly enforced in backend queries.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/job-management

Recommended commit message.
feat: add job management CRUD and UI

Recommended Pull Request title.
Feat: Job Management
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Revert migrations, delete job endpoints and pages.
------------------------------------------------------------
Common Mistakes
Mistake: Missing user ownership checks on update/delete. Fix: Always filter by current_user.id in DB queries.
------------------------------------------------------------
Estimated Complexity
Medium
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 8: Resume Upload
------------------------------------------------------------
Objective
Build the infrastructure and UI for uploading candidate resumes securely.
------------------------------------------------------------
Business Goal
Why does this phase exist?
To ingest candidate data into the platform.

How does it contribute to the final product?
This is the entry point for the candidate pipeline, triggering all subsequent AI analysis steps.
------------------------------------------------------------
Scope
Exactly what is included.
File upload API (multipart/form-data), storage service (local/S3), UI drag-and-drop component.

Exactly what is NOT included.
Parsing the PDF text, extracting skills, or saving candidate profiles.
------------------------------------------------------------
Dependencies
Phase 7
------------------------------------------------------------
Files Allowed
backend/api/upload.py, backend/services/storage.py, frontend/components/UploadDropzone.tsx
------------------------------------------------------------
Files Protected
Job management logic.
------------------------------------------------------------
Deliverables
A user can drag and drop a PDF, and it is saved securely on the backend/storage layer.
------------------------------------------------------------
Implementation Order
1.\nCreate StorageService abstraction (local disk for MVP, or S3).\n2.\nImplement POST /upload endpoint accepting UploadFile.\n3.\nAdd file type validation (PDF only) and size limits.\n4.\nImplement frontend Drag-and-Drop UI.\n5.\nHandle upload progress and success/error states.
------------------------------------------------------------
Coding Standards
Validate file mimetypes securely (not just extension). Limit file sizes. Use asynchronous file saving.
------------------------------------------------------------
Acceptance Criteria
- [ ] PDF files are accepted and saved.
- [ ] Non-PDF files are rejected with a clear error.
- [ ] Files over size limit are rejected.
- [ ] UI shows loading state during upload.
------------------------------------------------------------
Testing Checklist
Unit Tests: File validation logic.
Integration Tests: Upload endpoint with mock file.
Manual Tests: Upload valid PDF, invalid image, large file.
API Tests: Test multipart payload handling.
Frontend Tests: Dropzone state tests.
------------------------------------------------------------
Verification Checklist
- [ ] Verify storage paths are secure and not publicly accessible.
- [ ] Verify robust error handling for broken uploads.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/resume-upload

Recommended commit message.
feat: implement resume file upload mechanism

Recommended Pull Request title.
Feat: Resume Upload
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Delete upload endpoints and storage logic.
------------------------------------------------------------
Common Mistakes
Mistake: Blocking the main event loop during file save. Fix: Use aiofiles or run sync IO in threadpool.
Mistake: Trusting user-provided filenames. Fix: Generate unique UUIDs for stored files.
------------------------------------------------------------
Estimated Complexity
Medium
------------------------------------------------------------
Estimated Duration
1 Day
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 9: Candidate Management
------------------------------------------------------------
Objective
Implement basic CRUD and list views for Candidate profiles.
------------------------------------------------------------
Business Goal
Why does this phase exist?
To allow recruiters to view and manage the talent pool.

How does it contribute to the final product?
Stores the structured output of parsed resumes and allows recruiters to track them.
------------------------------------------------------------
Scope
Exactly what is included.
Candidate DB Model, CRUD API, Candidates List Page, Candidate Detail Page.

Exactly what is NOT included.
Semantic search or matching (handled later).
------------------------------------------------------------
Dependencies
Phase 4, Phase 6
------------------------------------------------------------
Files Allowed
backend/models/candidate.py, backend/api/candidates.py, frontend/app/dashboard/candidates/*
------------------------------------------------------------
Files Protected
Upload and Job logic.
------------------------------------------------------------
Deliverables
UI to list, view, and manually edit candidate records.
------------------------------------------------------------
Implementation Order
1.\nCreate Candidate DB Model and migration.\n2.\nImplement Candidate CRUD endpoints.\n3.\nImplement Frontend API service.\n4.\nCreate Candidates List UI (table/cards).\n5.\nCreate Candidate Detail UI.
------------------------------------------------------------
Coding Standards
Use pagination for list APIs. Use robust Pydantic models for Candidate schema.
------------------------------------------------------------
Acceptance Criteria
- [ ] Candidate list renders correctly.
- [ ] Pagination works.
- [ ] Detail view displays candidate info.
------------------------------------------------------------
Testing Checklist
Unit Tests: Schema validation.
Integration Tests: GET list with pagination.
Manual Tests: View list, click into detail.
API Tests: Test pagination parameters (skip/limit).
Frontend Tests: Table rendering.
------------------------------------------------------------
Verification Checklist
- [ ] Verify index on candidate email/phone if applicable.
- [ ] Verify pagination performance.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/candidate-management

Recommended commit message.
feat: add candidate management endpoints and UI

Recommended Pull Request title.
Feat: Candidate Management
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Revert migration, remove endpoints.
------------------------------------------------------------
Common Mistakes
Mistake: Returning all candidates without pagination. Fix: Always use limit/offset or cursor pagination.
------------------------------------------------------------
Estimated Complexity
Medium
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 10: JD Understanding
------------------------------------------------------------
Objective
Integrate LLM to parse raw Job Descriptions and extract structured requirements.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Standardizes job requirements to enable accurate matching against candidate profiles.

How does it contribute to the final product?
Transforms unstructured text into structured JSON (skills, experience, roles) for the matching engine.
------------------------------------------------------------
Scope
Exactly what is included.
LLM Service (OpenAI/Anthropic integration), Prompt engineering, structured output parsing (Pydantic), updating Job model.

Exactly what is NOT included.
Extracting data from resumes.
------------------------------------------------------------
Dependencies
Phase 7
------------------------------------------------------------
Files Allowed
backend/services/llm.py, backend/api/jobs.py
------------------------------------------------------------
Files Protected
Core models, authentication.
------------------------------------------------------------
Deliverables
When a JD is saved, it is automatically processed and structured data is saved alongside it.
------------------------------------------------------------
Implementation Order
1.\nSetup LLM client and API keys.\n2.\nDesign system prompt and Pydantic schema for JD extraction.\n3.\nImplement JD extraction function.\n4.\nIntegrate extraction into Job Creation/Update flow.\n5.\nUpdate Job Detail UI to show extracted skills.
------------------------------------------------------------
Coding Standards
Use structured outputs (JSON mode / function calling) to guarantee format. Handle LLM rate limits and failures gracefully.
------------------------------------------------------------
Acceptance Criteria
- [ ] Raw JD text is converted to JSON containing skills and experience.
- [ ] UI displays extracted data.
- [ ] Failure in LLM degrades gracefully (saves raw text).
------------------------------------------------------------
Testing Checklist
Unit Tests: Mock LLM response and test parsing.
Integration Tests: Test job creation flow with mock LLM.
Manual Tests: Paste complex JD, verify extracted skills.
API Tests: N/A
Frontend Tests: N/A
------------------------------------------------------------
Verification Checklist
- [ ] Verify prompt is robust against weirdly formatted JDs.
- [ ] Verify costs are minimized by using appropriate model sizes.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/jd-understanding

Recommended commit message.
feat: integrate LLM for JD structured extraction

Recommended Pull Request title.
Feat: JD Understanding
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Remove LLM call from Job creation pipeline.
------------------------------------------------------------
Common Mistakes
Mistake: Relying on regex for LLM output parsing. Fix: Use native JSON mode or function calling features of the LLM API.
------------------------------------------------------------
Estimated Complexity
High
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 11: Resume Understanding
------------------------------------------------------------
Objective
Extract structured data (skills, experience, education) from uploaded PDFs using LLMs.
------------------------------------------------------------
Business Goal
Why does this phase exist?
To turn raw unstructured resumes into standardized, queryable profiles.

How does it contribute to the final product?
Creates the structured candidate record that the system will search and match against.
------------------------------------------------------------
Scope
Exactly what is included.
PDF text extraction (PyMuPDF/pdfplumber), LLM prompt for resume parsing, creating Candidate record automatically.

Exactly what is NOT included.
Generating vector embeddings.
------------------------------------------------------------
Dependencies
Phase 8, Phase 9, Phase 10
------------------------------------------------------------
Files Allowed
backend/services/parser.py, backend/api/upload.py
------------------------------------------------------------
Files Protected
Storage service core logic.
------------------------------------------------------------
Deliverables
Uploading a resume automatically creates a fully populated Candidate profile.
------------------------------------------------------------
Implementation Order
1.\nImplement PDF text extraction utility.\n2.\nDesign LLM prompt and Pydantic schema for Resume extraction.\n3.\nImplement parsing logic pipeline (PDF -> Text -> LLM -> JSON).\n4.\nConnect upload endpoint to parsing pipeline.\n5.\nSave result to Candidate DB model.
------------------------------------------------------------
Coding Standards
Handle OCR gracefully if possible (or reject image-only PDFs for MVP). Validate LLM output strictly.
------------------------------------------------------------
Acceptance Criteria
- [ ] PDF upload results in a new Candidate record.
- [ ] Skills and work history are accurately extracted.
- [ ] Errors during parsing are reported to the user.
------------------------------------------------------------
Testing Checklist
Unit Tests: PDF text extraction on sample files.
Integration Tests: Upload -> Parse -> DB save flow.
Manual Tests: Upload 5 different resume formats.
API Tests: N/A
Frontend Tests: N/A
------------------------------------------------------------
Verification Checklist
- [ ] Verify PII is extracted correctly.
- [ ] Verify pipeline handles very long resumes without exceeding token limits.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/resume-understanding

Recommended commit message.
feat: implement PDF parsing and LLM data extraction

Recommended Pull Request title.
Feat: Resume Understanding
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Disconnect parsing pipeline from upload endpoint.
------------------------------------------------------------
Common Mistakes
Mistake: Failing on unreadable PDFs. Fix: Catch PDF parsing errors and return a clean 400 Bad Request to the user.
------------------------------------------------------------
Estimated Complexity
High
------------------------------------------------------------
Estimated Duration
3 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 12: Embeddings
------------------------------------------------------------
Objective
Generate dense vector representations of JDs and Resumes for semantic comparison.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Keyword matching is insufficient; embeddings understand the semantic meaning of skills.

How does it contribute to the final product?
Converts text into numbers so the mathematical Ranking Engine can compute similarity.
------------------------------------------------------------
Scope
Exactly what is included.
Integration with Embedding provider (OpenAI text-embedding-3 or local HuggingFace), embedding generation utility.

Exactly what is NOT included.
Storing embeddings in FAISS.
------------------------------------------------------------
Dependencies
Phase 10, Phase 11
------------------------------------------------------------
Files Allowed
backend/services/embeddings.py
------------------------------------------------------------
Files Protected
LLM parsing logic.
------------------------------------------------------------
Deliverables
A utility service capable of converting text strings into high-dimensional float arrays.
------------------------------------------------------------
Implementation Order
1.\nSetup Embedding API client.\n2.\nCreate function to format Candidate data into an embeddable string.\n3.\nCreate function to format JD data into an embeddable string.\n4.\nImplement get_embedding() function with retries.
------------------------------------------------------------
Coding Standards
Ensure the text being embedded is clean and focused. Cache embeddings if possible.
------------------------------------------------------------
Acceptance Criteria
- [ ] get_embedding returns a valid vector.
- [ ] API limits are respected (batching if necessary).
------------------------------------------------------------
Testing Checklist
Unit Tests: Format functions output correct strings.
Integration Tests: Test API call with mock.
Manual Tests: Generate embedding in Python shell.
API Tests: N/A
Frontend Tests: N/A
------------------------------------------------------------
Verification Checklist
- [ ] Verify the choice of string formatting maximizes semantic meaning.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/embeddings

Recommended commit message.
feat: implement vector embedding generation service

Recommended Pull Request title.
Feat: Embeddings
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Revert embedding service file.
------------------------------------------------------------
Common Mistakes
Mistake: Embedding too much noise. Fix: Construct a focused string (e.g., "Skills: X, Y. Experience: Z") rather than embedding the raw PDF text.
------------------------------------------------------------
Estimated Complexity
Medium
------------------------------------------------------------
Estimated Duration
1 Day
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 13: FAISS Integration
------------------------------------------------------------
Objective
Setup local FAISS vector database to store and retrieve candidate embeddings.
------------------------------------------------------------
Business Goal
Why does this phase exist?
PostgreSQL cannot efficiently perform nearest-neighbor vector search without extensions; FAISS is fast and lightweight for the MVP.

How does it contribute to the final product?
Acts as the search engine that quickly finds the candidates closest to a JD.
------------------------------------------------------------
Scope
Exactly what is included.
FAISS installation, index creation, index persistence (saving to disk), insert/delete operations.

Exactly what is NOT included.
Querying the index.
------------------------------------------------------------
Dependencies
Phase 12
------------------------------------------------------------
Files Allowed
backend/services/vector_db.py, requirements.txt/pyproject.toml
------------------------------------------------------------
Files Protected
Embedding generation logic.
------------------------------------------------------------
Deliverables
A VectorDB service class that can add embeddings and save state to disk.
------------------------------------------------------------
Implementation Order
1.\nInstall faiss-cpu.\n2.\nCreate VectorDB service class.\n3.\nImplement index initialization (IndexFlatL2 or IndexIVFFlat).\n4.\nImplement add_candidate(id, vector).\n5.\nImplement save_index() and load_index().\n6.\nWire up add_candidate to the Resume parsing pipeline.
------------------------------------------------------------
Coding Standards
Handle FAISS state carefully in a FastAPI async environment. Ensure index is saved to disk periodically or on shutdown to prevent data loss.
------------------------------------------------------------
Acceptance Criteria
- [ ] Candidate vector is added to FAISS upon upload.
- [ ] Index persists across server restarts.
- [ ] FAISS IDs correctly map back to PostgreSQL Candidate IDs.
------------------------------------------------------------
Testing Checklist
Unit Tests: Add vector, verify index count increases.
Integration Tests: Upload resume -> parse -> embed -> insert into FAISS.
Manual Tests: Restart server, verify vector count remains.
API Tests: N/A
Frontend Tests: N/A
------------------------------------------------------------
Verification Checklist
- [ ] Verify ID mapping strategy (FAISS requires integer IDs, ensure they map to DB IDs correctly).
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/faiss-integration

Recommended commit message.
feat: integrate FAISS for vector storage

Recommended Pull Request title.
Feat: FAISS Integration
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Remove FAISS calls from parsing pipeline, delete FAISS index file.
------------------------------------------------------------
Common Mistakes
Mistake: Forgetting that FAISS runs in-memory and losing data on restart. Fix: Always implement load/save mechanisms on startup/shutdown.
------------------------------------------------------------
Estimated Complexity
High
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 14: Semantic Search
------------------------------------------------------------
Objective
Query the FAISS index using a JD embedding to retrieve matching candidates.
------------------------------------------------------------
Business Goal
Why does this phase exist?
This is the core value proposition: finding candidates based on meaning rather than keywords.

How does it contribute to the final product?
Connects the Job Description to the Candidate pool to generate a list of matches.
------------------------------------------------------------
Scope
Exactly what is included.
FAISS search function, backend matching endpoint, frontend matching UI integration.

Exactly what is NOT included.
Complex ranking logic (hard filtering).
------------------------------------------------------------
Dependencies
Phase 13
------------------------------------------------------------
Files Allowed
backend/services/vector_db.py, backend/api/match.py, frontend/app/dashboard/jobs/[id]/matches/page.tsx
------------------------------------------------------------
Files Protected
Insertion logic.
------------------------------------------------------------
Deliverables
Recruiters can click "Find Matches" on a JD and see a list of relevant candidates.
------------------------------------------------------------
Implementation Order
1.\nImplement search(vector, top_k) in VectorDB service.\n2.\nCreate API endpoint GET /jobs/{id}/matches.\n3.\nEndpoint generates JD embedding, queries FAISS, and fetches Candidate DB records.\n4.\nImplement Match UI page for a specific Job.\n5.\nRender matched candidates.
------------------------------------------------------------
Coding Standards
Handle cases where FAISS index is empty. Convert FAISS distances (L2) into a human-readable similarity score (0-100%).
------------------------------------------------------------
Acceptance Criteria
- [ ] API returns top K candidates for a job.
- [ ] Matches are contextually relevant.
- [ ] UI displays matches with their similarity scores.
------------------------------------------------------------
Testing Checklist
Unit Tests: Test search utility with known vectors.
Integration Tests: Full match endpoint flow.
Manual Tests: Run search, verify results make sense subjectively.
API Tests: Ensure 404 if Job ID is invalid.
Frontend Tests: UI rendering tests.
------------------------------------------------------------
Verification Checklist
- [ ] Verify distance-to-score conversion math is sound.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/semantic-search

Recommended commit message.
feat: implement semantic search endpoint and UI

Recommended Pull Request title.
Feat: Semantic Search
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Remove match endpoint and UI page.
------------------------------------------------------------
Common Mistakes
Mistake: Returning L2 distance directly to the user. Fix: Normalize it to a percentage score for better UX.
------------------------------------------------------------
Estimated Complexity
Medium
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 15: Ranking Engine
------------------------------------------------------------
Objective
Combine semantic similarity with exact-match rules (years of experience, location) to rank candidates.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Semantic search alone isn't enough; a candidate might be a 99% match for skills but have 1 year of experience instead of the required 5.

How does it contribute to the final product?
Refines the raw FAISS output into a final, actionable ranked list.
------------------------------------------------------------
Scope
Exactly what is included.
Ranking algorithm/service, updating the match endpoint, UI indicators for hard requirements.

Exactly what is NOT included.
LLM-based explainability.
------------------------------------------------------------
Dependencies
Phase 14
------------------------------------------------------------
Files Allowed
backend/services/ranking.py, backend/api/match.py, frontend/components/MatchCard.tsx
------------------------------------------------------------
Files Protected
VectorDB search internals.
------------------------------------------------------------
Deliverables
A refined list of matches where candidates are penalized if they miss hard requirements.
------------------------------------------------------------
Implementation Order
1.\nCreate RankingService.\n2.\nImplement logic to compare Candidate extracted data vs JD extracted data (e.g. Years Exp).\n3.\nCreate a composite score (e.g. 70% semantic, 30% rule-based).\n4.\nIntegrate RankingService into the match API endpoint.\n5.\nUpdate UI to show why a score was reduced.
------------------------------------------------------------
Coding Standards
Keep ranking weights configurable (e.g., in a constants file).
------------------------------------------------------------
Acceptance Criteria
- [ ] Candidates missing hard requirements rank lower than those who meet them.
- [ ] UI clearly shows match breakdown.
------------------------------------------------------------
Testing Checklist
Unit Tests: Test ranking math with edge case inputs.
Integration Tests: Match API produces correctly sorted list.
Manual Tests: Verify ordering of 5 specific test candidates.
API Tests: N/A
Frontend Tests: UI validation.
------------------------------------------------------------
Verification Checklist
- [ ] Verify the algorithm does not break if a candidate profile is missing fields.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/ranking-engine

Recommended commit message.
feat: implement hybrid semantic and rule-based ranking

Recommended Pull Request title.
Feat: Ranking Engine
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Revert match endpoint to use pure semantic score.
------------------------------------------------------------
Common Mistakes
Mistake: Over-penalizing semantic score. Fix: Ensure weights are balanced and easily adjustable.
------------------------------------------------------------
Estimated Complexity
High
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 16: Explainability Engine
------------------------------------------------------------
Objective
Use an LLM to generate a human-readable explanation of WHY a candidate matches a job.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Recruiters need to trust the AI. Providing a generated summary builds trust and speeds up their review.

How does it contribute to the final product?
Synthesizes the JD requirements and the Candidate resume into a concise summary.
------------------------------------------------------------
Scope
Exactly what is included.
LLM prompt for explainability, API integration, UI component to display explanation.

Exactly what is NOT included.
Real-time chat (handled in Copilot phase).
------------------------------------------------------------
Dependencies
Phase 15
------------------------------------------------------------
Files Allowed
backend/services/explain.py, backend/api/match.py, frontend/components/ExplanationBox.tsx
------------------------------------------------------------
Files Protected
Ranking math.
------------------------------------------------------------
Deliverables
A paragraph detailing "Strengths", "Weaknesses", and "Overall Fit" for top candidates.
------------------------------------------------------------
Implementation Order
1.\nCreate ExplainService with an LLM prompt.\n2.\nPrompt takes JD JSON and Candidate JSON and outputs a summary.\n3.\nAdd explanation endpoint (or include in match response).\n4.\nImplement UI to show explanation (possibly lazy-loaded).\n5.\nHandle loading states for LLM generation.
------------------------------------------------------------
Coding Standards
Cache these explanations! Do not call the LLM every time a recruiter views a match. Store the explanation in DB.
------------------------------------------------------------
Acceptance Criteria
- [ ] LLM generates a coherent, accurate summary.
- [ ] Explanations are cached in DB.
- [ ] UI displays summary nicely.
------------------------------------------------------------
Testing Checklist
Unit Tests: N/A
Integration Tests: Test caching logic.
Manual Tests: Read explanation for accuracy.
API Tests: Verify fast response on second request.
Frontend Tests: Loading skeletons.
------------------------------------------------------------
Verification Checklist
- [ ] Verify caching logic works to prevent massive LLM bills.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/explainability-engine

Recommended commit message.
feat: add LLM generated explainability for matches

Recommended Pull Request title.
Feat: Explainability Engine
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Disable explanation UI component.
------------------------------------------------------------
Common Mistakes
Mistake: Generating explanations synchronously for all matches in the list. Fix: Generate on-demand (lazy load) or asynchronously in the background for top 5 only.
------------------------------------------------------------
Estimated Complexity
Medium
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 17: Hidden Talent Discovery
------------------------------------------------------------
Objective
Implement a secondary search mode that relaxes exact constraints to find "adjacent" talent.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Recruiters often miss great candidates due to overly strict JD requirements. This feature highlights candidates with transferable skills.

How does it contribute to the final product?
Modifies the ranking engine weights to prioritize semantic similarity over hard constraints and flags these candidates.
------------------------------------------------------------
Scope
Exactly what is included.
Search toggle (Strict vs Discovery mode), adjusting ranking weights dynamically, UI badges for "Hidden Gem".

Exactly what is NOT included.
Modifying the base FAISS index.
------------------------------------------------------------
Dependencies
Phase 15
------------------------------------------------------------
Files Allowed
backend/api/match.py, backend/services/ranking.py, frontend/app/dashboard/jobs/[id]/matches/page.tsx
------------------------------------------------------------
Files Protected
Explainability engine.
------------------------------------------------------------
Deliverables
A toggle on the UI that reveals high-potential candidates who miss 1-2 hard requirements.
------------------------------------------------------------
Implementation Order
1.\nUpdate API to accept a "mode" parameter (strict, discovery).\n2.\nUpdate RankingService to alter weights based on mode.\n3.\nFlag candidates who score low on rules but high on semantics as "Hidden Gems".\n4.\nAdd toggle to Frontend UI.\n5.\nRender "Hidden Gem" badges.
------------------------------------------------------------
Coding Standards
Ensure UI clearly communicates WHY a candidate is a hidden gem.
------------------------------------------------------------
Acceptance Criteria
- [ ] Toggle switches results.
- [ ] Hidden gems are successfully identified.
- [ ] UI updates reflect the new ranking.
------------------------------------------------------------
Testing Checklist
Unit Tests: Ranking service weight toggle logic.
Integration Tests: API respects mode param.
Manual Tests: Toggle switch and verify list changes.
API Tests: N/A
Frontend Tests: Component state test.
------------------------------------------------------------
Verification Checklist
- [ ] Verify the criteria for "Hidden Gem" is logically sound.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/hidden-talent

Recommended commit message.
feat: implement discovery mode for hidden talent

Recommended Pull Request title.
Feat: Hidden Talent Discovery
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Hide UI toggle.
------------------------------------------------------------
Common Mistakes
Mistake: Making discovery mode the default. Fix: Strict mode should be default to align with user expectations initially.
------------------------------------------------------------
Estimated Complexity
Low
------------------------------------------------------------
Estimated Duration
1 Day
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 18: Candidate Comparison
------------------------------------------------------------
Objective
Build a UI to compare 2-3 candidates side-by-side against JD requirements.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Helps recruiters make final decisions between top applicants.

How does it contribute to the final product?
Provides a visual, structured breakdown of candidate attributes.
------------------------------------------------------------
Scope
Exactly what is included.
Comparison API endpoint, side-by-side frontend UI, radar charts for skills (optional).

Exactly what is NOT included.
LLM generated comparison summary.
------------------------------------------------------------
Dependencies
Phase 14
------------------------------------------------------------
Files Allowed
frontend/app/dashboard/compare/page.tsx, backend/api/candidates.py
------------------------------------------------------------
Files Protected
Matching logic.
------------------------------------------------------------
Deliverables
Recruiters can select candidates and view them on a dedicated comparison screen.
------------------------------------------------------------
Implementation Order
1.\nImplement UI to "Select for Comparison" in match list.\n2.\nCreate Comparison View page.\n3.\nFetch full candidate details for selected IDs.\n4.\nRender side-by-side table of extracted skills, experience, and match scores.\n5.\nImplement visual charts (if using Recharts/Chart.js).
------------------------------------------------------------
Coding Standards
Ensure the UI is strictly organized and handles missing data gracefully without breaking alignment.
------------------------------------------------------------
Acceptance Criteria
- [ ] Users can select up to 3 candidates.
- [ ] Comparison page renders data accurately.
- [ ] Visuals are clear and responsive.
------------------------------------------------------------
Testing Checklist
Unit Tests: N/A
Integration Tests: N/A
Manual Tests: Select 3 candidates, verify table alignment and data.
API Tests: GET multiple candidates by ID.
Frontend Tests: Selection state management.
------------------------------------------------------------
Verification Checklist
- [ ] Verify UI handles long skill lists without breaking the layout.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/candidate-comparison

Recommended commit message.
feat: implement side-by-side candidate comparison UI

Recommended Pull Request title.
Feat: Candidate Comparison
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Remove comparison buttons and route.
------------------------------------------------------------
Common Mistakes
Mistake: UI breaking on mobile. Fix: Implement a stacked or scrollable view for mobile comparison.
------------------------------------------------------------
Estimated Complexity
Medium
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 19: AI Recruiter Copilot
------------------------------------------------------------
Objective
Integrate a conversational AI interface for recruiters to ask questions about the candidate pool.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Provides a natural language interface to query complex data.

How does it contribute to the final product?
Combines LLMs with database querying capabilities.
------------------------------------------------------------
Scope
Exactly what is included.
Chat API endpoint, chat UI component, LLM tool calling/RAG to query candidate DB.

Exactly what is NOT included.
Voice interface, sending emails to candidates.
------------------------------------------------------------
Dependencies
Phase 10
------------------------------------------------------------
Files Allowed
backend/api/chat.py, backend/services/copilot.py, frontend/components/ChatInterface.tsx
------------------------------------------------------------
Files Protected
Core parsing logic.
------------------------------------------------------------
Deliverables
A chat widget where recruiters can ask questions and get data-backed answers.
------------------------------------------------------------
Implementation Order
1.\nCreate Chat UI component (sticky or modal).\n2.\nImplement Chat API endpoint.\n3.\nDevelop Copilot prompt and equip it with tools (e.g., search_candidates, get_job_details).\n4.\nImplement RAG to inject context into the prompt based on the recruiter's current page.\n5.\nHandle chat streaming responses.
------------------------------------------------------------
Coding Standards
Prevent prompt injection. Restrict the Copilot to only access data owned by the recruiter. Use streaming for better UX.
------------------------------------------------------------
Acceptance Criteria
- [ ] Copilot can answer questions about specific candidates.
- [ ] Copilot streams responses.
- [ ] UI looks polished.
------------------------------------------------------------
Testing Checklist
Unit Tests: Tool execution logic.
Integration Tests: Chat API flow.
Manual Tests: Ask "who is the best fit for Job X?"
API Tests: SSE streaming test.
Frontend Tests: Chat auto-scroll.
------------------------------------------------------------
Verification Checklist
- [ ] Verify strict security boundaries; Copilot MUST NOT reveal other users data.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/ai-copilot

Recommended commit message.
feat: integrate conversational AI copilot

Recommended Pull Request title.
Feat: AI Copilot
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Disable Chat UI component.
------------------------------------------------------------
Common Mistakes
Mistake: Not using streaming. Fix: Implement Server-Sent Events (SSE) or WebSockets.
------------------------------------------------------------
Estimated Complexity
Very High
------------------------------------------------------------
Estimated Duration
4 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 20: Analytics Dashboard
------------------------------------------------------------
Objective
Provide high-level metrics on recruitment performance.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Users need to measure their success and system usage.

How does it contribute to the final product?
Aggregates DB data to populate the empty widgets created in Phase 6.
------------------------------------------------------------
Scope
Exactly what is included.
Analytics API endpoints, DB aggregation queries, Frontend charting integration.

Exactly what is NOT included.
Advanced custom report building.
------------------------------------------------------------
Dependencies
Phase 6, Phase 9
------------------------------------------------------------
Files Allowed
backend/api/analytics.py, frontend/app/dashboard/page.tsx
------------------------------------------------------------
Files Protected
Core models.
------------------------------------------------------------
Deliverables
Dashboard displays real numbers: Total Jobs, Total Candidates, Matches Found, etc.
------------------------------------------------------------
Implementation Order
1.\nWrite SQL/SQLAlchemy aggregation queries for key metrics.\n2.\nCreate API endpoints to serve data.\n3.\nIntegrate charting library into frontend.\n4.\nReplace placeholder dashboard widgets with live data components.\n5.\nImplement basic time filtering.
------------------------------------------------------------
Coding Standards
Optimize aggregation queries (use indices). Cache analytics responses if data volume is high.
------------------------------------------------------------
Acceptance Criteria
- [ ] Dashboard displays accurate numbers.
- [ ] Charts render correctly.
- [ ] Data respects user boundaries.
------------------------------------------------------------
Testing Checklist
Unit Tests: Aggregation logic.
Integration Tests: API endpoint performance.
Manual Tests: Verify numbers match manual DB count.
API Tests: N/A
Frontend Tests: Chart rendering.
------------------------------------------------------------
Verification Checklist
- [ ] Verify performance; dashboard load should be < 1s.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/analytics

Recommended commit message.
feat: implement analytics dashboard data

Recommended Pull Request title.
Feat: Analytics Dashboard
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Revert to placeholder widgets.
------------------------------------------------------------
Common Mistakes
Mistake: N+1 query problems in analytics calculations. Fix: Use SQLAlchemy func.count and group_by correctly.
------------------------------------------------------------
Estimated Complexity
Low
------------------------------------------------------------
Estimated Duration
1 Day
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 21: End-to-End Integration
------------------------------------------------------------
Objective
Ensure all subsystems flow together flawlessly.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Individual components work, but the system must function cohesively for the user.

How does it contribute to the final product?
Ties the asynchronous processes together and handles edge cases where pipelines fail midway.
------------------------------------------------------------
Scope
Exactly what is included.
Background task queues (Celery/RQ or FastAPI BackgroundTasks), robust error handling, pipeline state tracking in DB.

Exactly what is NOT included.
New feature development.
------------------------------------------------------------
Dependencies
Phase 1-20
------------------------------------------------------------
Files Allowed
backend/services/pipeline.py, backend/api/*, frontend/components/*
------------------------------------------------------------
Files Protected
None
------------------------------------------------------------
Deliverables
A resilient system where a resume upload seamlessly moves through all AI states without blocking the UI.
------------------------------------------------------------
Implementation Order
1.\nImplement a state machine for Candidates.\n2.\nRefactor upload endpoint to trigger pipeline via BackgroundTasks or Celery.\n3.\nUpdate UI to poll or use WebSockets for pipeline status updates.\n4.\nImplement retry logic for LLM/Embedding API failures.\n5.\nEnsure FAISS index is consistently synchronized with DB state.
------------------------------------------------------------
Coding Standards
Assume external APIs (OpenAI) will fail and implement exponential backoff. Do not block HTTP responses on heavy processing.
------------------------------------------------------------
Acceptance Criteria
- [ ] Upload responds instantly; processing happens in background.
- [ ] UI updates when processing is complete.
- [ ] Failures are logged and candidate state is marked as Failed.
------------------------------------------------------------
Testing Checklist
Unit Tests: Pipeline state transitions.
Integration Tests: Full async upload to index flow.
Manual Tests: Upload 10 resumes at once, verify they process successfully.
API Tests: Verify upload endpoint speed.
Frontend Tests: UI polling logic.
------------------------------------------------------------
Verification Checklist
- [ ] Verify no race conditions exist between DB commits and FAISS insertions.
------------------------------------------------------------
Git Strategy
Recommended branch name.
chore/e2e-integration

Recommended commit message.
chore: implement async pipeline and state tracking

Recommended Pull Request title.
Chore: E2E Integration
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Revert to synchronous processing.
------------------------------------------------------------
Common Mistakes
Mistake: Silent failures in background tasks. Fix: Ensure exceptions in background tasks update the DB state to "Failed" so the user knows.
------------------------------------------------------------
Estimated Complexity
High
------------------------------------------------------------
Estimated Duration
3 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 22: Testing & QA
------------------------------------------------------------
Objective
Establish high confidence in the system before launch.
------------------------------------------------------------
Business Goal
Why does this phase exist?
To prevent production bugs and ensure a smooth demo for the hackathon.

How does it contribute to the final product?
Validates critical paths.
------------------------------------------------------------
Scope
Exactly what is included.
Writing missing unit/integration tests, setting up CI pipeline testing, manual QA session.

Exactly what is NOT included.
100% test coverage.
------------------------------------------------------------
Dependencies
Phase 21
------------------------------------------------------------
Files Allowed
tests/*, .github/workflows/*
------------------------------------------------------------
Files Protected
Application code (unless fixing bugs).
------------------------------------------------------------
Deliverables
A passing CI pipeline and a bug-free critical path.
------------------------------------------------------------
Implementation Order
1.\nSetup Pytest environment properly.\n2.\nWrite API integration tests for Auth, Jobs, Candidates, Match.\n3.\nWrite frontend tests for critical flows.\n4.\nSetup GitHub Actions to run tests on PR.\n5.\nConduct manual Bug Bash.
------------------------------------------------------------
Coding Standards
Focus on testing the critical path (Login -> Create Job -> Upload Resume -> Match). Mock external LLM APIs.
------------------------------------------------------------
Acceptance Criteria
- [ ] CI pipeline runs and passes.
- [ ] Critical paths are tested automatically.
- [ ] All high-priority bugs fixed.
------------------------------------------------------------
Testing Checklist
Unit Tests: Write missing tests.
Integration Tests: Core flow tests.
Manual Tests: Edge case hunting.
API Tests: N/A
Frontend Tests: N/A
------------------------------------------------------------
Verification Checklist
- [ ] Verify LLM APIs are properly mocked in tests to avoid billing and latency in CI.
------------------------------------------------------------
Git Strategy
Recommended branch name.
chore/testing-qa

Recommended commit message.
chore: add comprehensive test suite and CI

Recommended Pull Request title.
Chore: Testing & QA
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
N/A
------------------------------------------------------------
Common Mistakes
Mistake: Testing LLMs in CI. Fix: Use VCR.py or manual mocking to stub LLM responses.
------------------------------------------------------------
Estimated Complexity
Medium
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 23: Performance Optimization
------------------------------------------------------------
Objective
Ensure the system is snappy and handles data efficiently.
------------------------------------------------------------
Business Goal
Why does this phase exist?
A slow AI product feels broken. UI needs to be responsive.

How does it contribute to the final product?
Reduces latency on heavy operations.
------------------------------------------------------------
Scope
Exactly what is included.
DB Indexing, API response caching, frontend lazy loading.

Exactly what is NOT included.
Infrastructure scaling.
------------------------------------------------------------
Dependencies
Phase 21
------------------------------------------------------------
Files Allowed
backend/models/*, backend/api/*, frontend/*
------------------------------------------------------------
Files Protected
Core logic structure.
------------------------------------------------------------
Deliverables
API endpoints return within acceptable timeframes (<500ms for standard, <3s for AI).
------------------------------------------------------------
Implementation Order
1.\nAnalyze slow DB queries and add indices.\n2.\nImplement Redis caching for static data or repeated AI explanations.\n3.\nOptimize frontend bundle size (dynamic imports).\n4.\nAdd pagination everywhere.
------------------------------------------------------------
Coding Standards
Measure before optimizing. Use proper cache invalidation strategies.
------------------------------------------------------------
Acceptance Criteria
- [ ] API response times drop.
- [ ] DB queries use indices.
- [ ] Frontend lighthouse score improves.
------------------------------------------------------------
Testing Checklist
Unit Tests: N/A
Integration Tests: Cache hit/miss tests.
Manual Tests: Use app, feel for sluggishness.
API Tests: Load test with Locust/JMeter.
Frontend Tests: N/A
------------------------------------------------------------
Verification Checklist
- [ ] Verify indices are actually being utilized via EXPLAIN ANALYZE.
------------------------------------------------------------
Git Strategy
Recommended branch name.
chore/optimization

Recommended commit message.
chore: implement caching and db indexing

Recommended Pull Request title.
Chore: Optimization
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Remove caching layer.
------------------------------------------------------------
Common Mistakes
Mistake: Premature optimization. Fix: Only optimize endpoints that are demonstrably slow during QA.
------------------------------------------------------------
Estimated Complexity
Medium
------------------------------------------------------------
Estimated Duration
1 Day
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 24: Hackathon Polish
------------------------------------------------------------
Objective
Make the application look incredibly premium and finalized for judges.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Perception is reality in hackathons. Great UI/UX wins.

How does it contribute to the final product?
Adds the final coat of paint, animations, and error states.
------------------------------------------------------------
Scope
Exactly what is included.
CSS tweaks, empty states, loading spinners, toast notifications, branding elements, micro-animations.

Exactly what is NOT included.
New backend features.
------------------------------------------------------------
Dependencies
Phase 23
------------------------------------------------------------
Files Allowed
frontend/*
------------------------------------------------------------
Files Protected
Backend.
------------------------------------------------------------
Deliverables
A visually stunning application ready for presentation.
------------------------------------------------------------
Implementation Order
1.\nImplement consistent loading skeletons for all data fetches.\n2.\nDesign and implement beautiful empty states.\n3.\nAdd Toast notifications for success/error actions.\n4.\nRefine color palette and typography.\n5.\nAdd micro-animations (optional).
------------------------------------------------------------
Coding Standards
Keep animations subtle. Ensure all UI elements are perfectly aligned.
------------------------------------------------------------
Acceptance Criteria
- [ ] No blank screens during loading.
- [ ] Errors pop up gracefully.
- [ ] UI feels polished.
------------------------------------------------------------
Testing Checklist
Unit Tests: N/A
Integration Tests: N/A
Manual Tests: Trigger every UI state (loading, empty, error, success).
API Tests: N/A
Frontend Tests: N/A
------------------------------------------------------------
Verification Checklist
- [ ] Peer review of UI aesthetics.
------------------------------------------------------------
Git Strategy
Recommended branch name.
feat/ui-polish

Recommended commit message.
feat: finalize UI/UX for hackathon presentation

Recommended Pull Request title.
Feat: Hackathon Polish
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Revert CSS changes.
------------------------------------------------------------
Common Mistakes
Mistake: Over-animating. Fix: Keep transitions under 300ms and avoid moving structural layout elements.
------------------------------------------------------------
Estimated Complexity
Low
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
Phase 25: Deployment
------------------------------------------------------------
Objective
Deploy the application to live servers for the hackathon submission.
------------------------------------------------------------
Business Goal
Why does this phase exist?
Judges need a live URL to interact with.

How does it contribute to the final product?
Moves code from local dev to production accessible internet.
------------------------------------------------------------
Scope
Exactly what is included.
Dockerization, deployment to Vercel (Frontend) and Render/GCP (Backend), DB hosting (Supabase/Neon), Domain setup.

Exactly what is NOT included.
Kubernetes, multi-region scaling.
------------------------------------------------------------
Dependencies
Phase 22
------------------------------------------------------------
Files Allowed
Dockerfile, docker-compose.yml, vercel.json
------------------------------------------------------------
Files Protected
Application logic.
------------------------------------------------------------
Deliverables
Live, accessible URLs for frontend and backend API.
------------------------------------------------------------
Implementation Order
1.\nWrite Backend Dockerfile.\n2.\nProvision managed PostgreSQL DB.\n3.\nDeploy Backend to Render/Railway/GCP Run.\n4.\nConfigure Backend env vars securely.\n5.\nDeploy Frontend to Vercel connected to live API URL.\n6.\nRun Alembic migrations on live DB.\n7.\nConfigure custom domains.
------------------------------------------------------------
Coding Standards
Do not commit production secrets. Use HTTPS strictly.
------------------------------------------------------------
Acceptance Criteria
- [ ] App is accessible via public URL.
- [ ] Uploads and AI features work in production.
- [ ] SSL is active.
------------------------------------------------------------
Testing Checklist
Unit Tests: N/A
Integration Tests: N/A
Manual Tests: Perform entire critical path on live URL.
API Tests: Verify live endpoints.
Frontend Tests: N/A
------------------------------------------------------------
Verification Checklist
- [ ] Verify CORS accepts the deployed frontend domain.
- [ ] Verify DB is not publicly accessible without auth.
------------------------------------------------------------
Git Strategy
Recommended branch name.
chore/deployment

Recommended commit message.
chore: setup docker and deployment configs

Recommended Pull Request title.
Chore: Deployment
------------------------------------------------------------
Rollback Plan
If the implementation fails,
how can it safely be reverted?
Rollback to previous deployment build on host provider.
------------------------------------------------------------
Common Mistakes
Mistake: Forgetting to update CORS origins in production. Fix: Ensure API allows the Vercel frontend URL.
------------------------------------------------------------
Estimated Complexity
High
------------------------------------------------------------
Estimated Duration
2 Days
------------------------------------------------------------
Phase Completion Checklist
- [ ] Backend Compiles
- [ ] Lint Passes
- [ ] Tests Pass
- [ ] Swagger Works
- [ ] Documentation Updated
- [ ] Git Commit Done
- [ ] Ready for Review
\n------------------------------------------------------------
FINAL SECTION
------------------------------------------------------------
1.
Overall Development Timeline
Total Estimated Duration: ~6-8 Weeks for one experienced developer (or 2-3 weeks for a team of 3).
- Weeks 1-2: Foundation, Auth, and DB Layer (Phases 1-6)
- Weeks 3-4: Core CRUD, Uploads, and AI Understanding (Phases 7-11)
- Weeks 5-6: Embeddings, Semantic Search, and Ranking Engine (Phases 12-18)
- Weeks 7-8: Copilot, Integration, QA, Polish, and Deployment (Phases 19-25)

2.
Critical Path
Repository Init -> Backend/Frontend Foundation -> Database -> Authentication -> Job Management -> Resume Upload -> Resume/JD Understanding -> Embeddings -> FAISS -> Semantic Search.

3.
Parallel Development Opportunities
- Frontend UI components can be built in parallel with backend endpoints using mocked data contracts.
- AI Copilot (Phase 19) can be developed independently alongside Semantic Search (Phase 14).
- Analytics Dashboard (Phase 20) UI can be developed in parallel with Ranking Engine.

4.
Project Risks
- LLM API Latency: High latency during JD/Resume parsing can degrade UX.
- PDF Parsing Accuracy: PyMuPDF/plumber might struggle with heavily formatted graphic resumes.
- FAISS State Loss: As an in-memory DB, failure to save FAISS indices on shutdown will cause data loss.

5.
Risk Mitigation
- Implement asynchronous BackgroundTasks for LLM calls with robust WebSocket/polling UI updates.
- Use a fallback LLM vision approach or gracefully reject unparsable resumes.
- Implement strict application lifecycle hooks to save FAISS state to disk, and synchronize on startup.

6.
Definition of Ready
- Phase is fully specced in Jira/Linear.
- Dependencies are merged into master.
- UI mockups (if applicable) are finalized.

7.
Definition of Done
- Phase Completion Checklist is fully checked.
- Code reviewed and approved by at least 1 peer.
- Merged into main branch and deployed to staging without breaking tests.

8.
Release Readiness Checklist
- E2E Tests Pass.
- Production environment variables securely injected.
- Database backups configured.
- FAISS persistence verified on live server.

9.
Hackathon Submission Checklist
- Live URL is accessible.
- Demo video recorded.
- GitHub repository public (or accessible to judges).
- README contains startup instructions and architecture overview.

10.
Engineering Best Practices
- Strict typing (TypeScript + Python Type Hints).
- PRs must be small and focused on a single Phase.
- Do not commit directly to main.

11.
AI Development Best Practices
- Cache LLM responses where possible.
- Use structured JSON outputs for reliable parsing.
- Keep prompts versioned in configuration, not hardcoded deep in logic.

12.
Recommended Review Process
- Async code reviews via GitHub PRs.
- Require passing CI before merge.
- Focus on security and performance during reviews.

13.
Recommended Git Workflow
- Feature Branching (e.g., feat/phase-name).
- Rebase before merging to maintain clean history.
- Squash commits on merge.

14.
Final Implementation Order
Execute strictly from Phase 1 through Phase 25. Deviations from the Critical Path must be approved by the Engineering Manager.
