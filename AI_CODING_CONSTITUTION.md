# RedScout AI - AI Coding Constitution

This document defines the strict engineering rules that every future implementation must follow. These rules guarantee that the codebase remains consistent, modular, production-ready, testable, maintainable, and backward-compatible. This Constitution, along with the Master Development Specification (MDS), Technical Design Specification (TDS), and Implementation Guide (IG), serves as the single source of truth for RedScout AI.

---

## SECTION 1: Engineering Philosophy

Every line of code committed to this repository must align with the following core engineering principles:

- **Build Small Modules**: Break complex problems into the smallest, self-contained, testable units possible.
- **Separation of Concerns (SoC)**: Ensure distinct boundaries between routing, business logic, data access, and presentation layers.
- **SOLID Principles**: Adhere strictly to Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion.
- **DRY (Don't Repeat Yourself)**: Abstract reusable logic into utilities, hooks, or shared services.
- **KISS (Keep It Simple, Stupid)**: Prioritize readability and simplicity over clever but unreadable optimizations.
- **YAGNI (You Aren't Gonna Need It)**: Do not write code for speculative future features; build only what the current phase requires.
- **Clean Architecture**: Isolate the domain logic from external dependencies (databases, UI, APIs).
- **Production Quality Over Shortcuts**: Never commit hacky workarounds. Do it right the first time to minimize technical debt.

---

## SECTION 2: Folder Rules

The repository is strictly organized. Maintain these boundaries to prevent architectural degradation.

### Frontend (`/frontend`)
- `/app`: Next.js App Router pages and layouts. (No business logic, only routing and page composition).
- `/components`: Reusable UI components (e.g., buttons, forms, shadcn/ui components).
- `/context`: React context providers (e.g., AuthContext).
- `/hooks`: Custom React hooks (`useUser`, `useUpload`).
- `/lib`: Utility functions and third-party integrations (e.g., Axios setup).
- `/types`: Global TypeScript definitions and interfaces.
- **New files ALLOWED**: Only within the defined subdirectories corresponding to their purpose.
- **New files NOT ALLOWED**: Extraneous directories outside this structure. Do not place UI components directly in `/app`.

### Backend (`/backend`)
- `/api`: FastAPI routers (endpoints only; delegate work to services).
- `/core`: Application configuration, security, and exception handling.
- `/db`: Database session management, SQLAlchemy setup, and Alembic migrations.
- `/models`: SQLAlchemy database models (tables).
- `/schemas`: Pydantic models (request/response validation).
- `/services`: Core business logic, LLM integrations, and FAISS orchestration.
- `/tests`: Pytest unit and integration tests.
- **New files ALLOWED**: Only mapped cleanly to their architectural role.
- **New files NOT ALLOWED**: Do not place business logic in `/api`. Do not place Pydantic schemas in `/models`.

---

## SECTION 3: File Naming Rules

Strict adherence to naming conventions ensures a highly readable codebase.

- **Python Naming**: `snake_case.py` for all files.
- **TypeScript Naming**: `camelCase.ts` for utilities and hooks. `kebab-case.ts` for configuration files.
- **React Components**: `PascalCase.tsx` (e.g., `CandidateCard.tsx`).
- **Hooks**: `camelCase.ts` prefixed with `use` (e.g., `useMatch.ts`).
- **Schemas**: `snake_case.py` (e.g., `job_schema.py`).
- **Services**: `snake_case.py` (e.g., `llm_service.py`).
- **Models**: `snake_case.py` (e.g., `user_model.py`).
- **Utilities**: `snake_case.py` or `camelCase.ts` (e.g., `text_utils.py`).
- **Tests**: `test_snake_case.py` for Python. `PascalCase.test.tsx` for React.

---

## SECTION 4: Backend Rules

- **FastAPI Conventions**: Keep endpoints thin. A route should only parse the request, call a service, and return a response.
- **Dependency Injection**: Strictly use FastAPI `Depends()` for database sessions, current user injection, and service instantiation.
- **Pydantic v2**: Use Pydantic v2 features for all data validation. Define explicit request and response models for every endpoint.
- **SQLAlchemy**: Use Async SQLAlchemy 2.0 style queries (`select()`, `session.execute()`).
- **Alembic**: All schema modifications must be accompanied by an auto-generated Alembic migration script. Never modify tables manually.
- **Logging**: Use the standard `logging` module. Log all critical state changes, errors, and external API calls. Do not log PII or secrets.
- **Error Handling**: Use global exception handlers in FastAPI. Raise custom HTTPExceptions with clear, actionable error messages.
- **Validation**: Fail fast. Validate all incoming data at the router boundary before it touches business logic.
- **Configuration**: Use `pydantic-settings` to load environment variables. Never hardcode configuration values.

---

## SECTION 5: Frontend Rules

- **Next.js App Router**: Leverage `layout.tsx`, `page.tsx`, and `loading.tsx`. Route definitions must align with App Router paradigms.
- **TypeScript**: Enforce strict TypeScript mode. The `any` type is strictly forbidden. Define explicit interfaces for all props and API responses.
- **Tailwind CSS**: Use utility classes for styling. Avoid custom CSS unless absolutely necessary for complex animations.
- **shadcn/ui**: Utilize shadcn components as the foundation for the UI. Customize them via Tailwind configuration.
- **React Query**: Use `@tanstack/react-query` for all data fetching, caching, and state synchronization. Avoid `useEffect` for data fetching.
- **Server Components**: Default to React Server Components (RSC). 
- **Client Components**: Add the `'use client'` directive only when interactivity (hooks, event listeners) is strictly required.

---

## SECTION 6: AI Rules

- **LLM Selection**: Gemini is the primary LLM for all text generation, explainability, and parsing tasks.
- **Embeddings**: Use Sentence Transformers for generating vector embeddings.
- **Vector Search**: Use FAISS for semantic similarity matching.
- **No Replacements**: Never replace approved AI technologies. Never introduce another LLM (e.g., OpenAI, Claude) without explicit architectural approval.
- **Caching**: Always cache expensive AI operations (e.g., Explainability generation) to prevent redundant API calls and reduce costs/latency.
- **Validation**: Always validate LLM output. Treat all AI-generated text as untrusted. Use structured outputs (JSON mode) and parse via Pydantic to ensure the schema matches expectations before saving to the database.

---

## SECTION 7: Database Rules

- **Database**: PostgreSQL is the primary transactional datastore.
- **Migrations**: Alembic manages all schema changes.
- **Async Execution**: Use `asyncpg` and Async SQLAlchemy for non-blocking I/O.
- **Naming Conventions**: Table names must be lowercase and plural (e.g., `users`, `jobs`). Columns must be `snake_case`.
- **Relationships**: Explicitly define SQLAlchemy `relationship()` attributes. Use lazy loading strategies carefully to avoid N+1 query problems.
- **Indexes**: Create indexes on all foreign keys, frequently queried columns (e.g., `email`), and sort fields.

---

## SECTION 8: API Rules

- **REST Naming**: Use nouns for resources, not verbs (e.g., `POST /jobs`, `GET /jobs/{id}`).
- **Validation**: Return clear 422 Unprocessable Entity errors if request validation fails.
- **Response Format**: Standardize API responses. Wrap lists in an object: `{ "data": [...] }`.
- **Error Format**: Return standard error structures: `{ "detail": "User-friendly error message" }`.
- **Status Codes**: Use correct HTTP status codes: 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 500 (Server Error).
- **Versioning**: API versioning must be handled at the router level (e.g., `/api/v1/...`).

---

## SECTION 9: Security Rules

- **Authentication**: Use JWT (JSON Web Tokens) for all API authentication.
- **Environment Variables**: Never commit `.env` files. Secrets must remain outside version control.
- **Password Hashing**: Use Passlib with `bcrypt` for secure password hashing.
- **File Uploads**: Validate file mimetypes securely. Ensure uploaded resumes (PDFs) are stored safely and cannot execute arbitrary code.
- **Rate Limiting**: Implement basic rate limiting on critical endpoints (login, AI generation) to prevent abuse.
- **Prompt Injection**: Sanitize user inputs before feeding them into Gemini prompts to prevent prompt injection attacks.
- **Secrets Management**: Keep API keys isolated to the backend layer. Never expose Gemini or FAISS configurations to the frontend.

---

## SECTION 10: Testing Rules

- **Unit Tests**: Test core business logic, ranking algorithms, and utility functions in isolation.
- **Integration Tests**: Test API endpoints with an isolated test database to ensure DB transactions and routing behave correctly.
- **Manual Tests**: Perform rigorous manual QA for every frontend feature.
- **AI Validation Tests**: Write deterministic tests for LLM parsing by mocking the Gemini API response to ensure Pydantic parsing behaves correctly.
- **Regression Tests**: Any fixed bug must include a test to prevent it from reoccurring.

---

## SECTION 11: Git Rules

- **Branch Naming**: Use semantic prefixes: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/` (e.g., `feat/resume-parsing`).
- **Commit Naming**: Use conventional commits (e.g., `feat: integrate FAISS vector search`).
- **Pull Request Naming**: Clearly state the objective (e.g., `Feat: FAISS Integration for Semantic Search`).
- **Merge Strategy**: Squash and merge into the main branch to keep git history clean.
- **Zero Breakage**: Never commit broken code. Ensure the application compiles and linting passes before pushing.

---

## SECTION 12: Performance Rules

- **Lazy Loading**: Lazy-load expensive frontend components or heavy assets.
- **Caching**: Utilize Redis (or memory cache) for static configuration data and repeated AI queries.
- **Pagination**: Implement pagination (limit/offset) on all list API endpoints (`/candidates`, `/jobs`).
- **Batch Processing**: When generating embeddings for multiple text chunks, batch the requests.
- **Background Jobs**: Execute heavy LLM parsing and PDF extraction in background tasks (FastAPI BackgroundTasks or Celery) so the HTTP request completes instantly.
- **Database Indexing**: Add proper database indexes on columns used in `WHERE` and `ORDER BY` clauses.

---

## SECTION 13: Documentation Rules

- **Module Documentation**: Every new module or significant service must include a module-level docstring explaining its purpose.
- **Function Documentation**: Public functions and complex private functions require docstrings outlining inputs, outputs, and side effects.
- **Complexity Explanation**: If code logic is complex (e.g., ranking algorithms, prompt engineering), leave inline comments explaining *why* it was written that way.
- **Continuous Updating**: Update the README and swagger documentation after completing each phase.

---

## SECTION 14: AI Development Rules

Every coding phase must begin by reviewing:
- Master Development Specification (MDS)
- Technical Design Specification (TDS)
- Implementation Guide (IG)
- AI Coding Constitution

Before writing any code, verify:
- The previous phase is fully completed.
- All existing tests are passing.
- The planned change contains no architecture violations.

**Strict Prohibitions:**
- **Never** rewrite completed modules unless fixing a documented bug.
- **Never** rename folders or deviate from the repository structure.
- **Never** modify unrelated files during a specific implementation phase.
- **Never** introduce placeholder code (`pass`, `TODO`, `console.log`) meant to be finished later unless explicitly tracked.
- **Never** generate incomplete implementations. Build it fully, or do not build it at all.

---

## SECTION 15: Definition of Ready

A phase is ready for implementation only when:
- All prerequisite dependencies (previous phases) are 100% completed.
- The architectural approach is understood and approved (as defined in the TDS).
- API contracts (requests/responses) are clearly defined.
- Acceptance criteria are thoroughly understood by the implementer.

---

## SECTION 16: Definition of Done

A phase is considered complete only when:
- Code compiles without warnings.
- All Unit and Integration tests pass.
- Linting (Ruff/Black/ESLint/Prettier) passes completely.
- Relevant documentation is updated.
- Git commit is finalized using standard naming conventions.
- All Acceptance Criteria defined in the Implementation Guide (IG) are fully satisfied.

---

## FINAL SECTION: AI Implementation Checklist

*Copy this checklist into every future AI prompt prior to implementation to ensure strict compliance with the Constitution.*

### AI Implementation Checklist

**Pre-Implementation Verification**
- [ ] Read and acknowledge the AI Coding Constitution.
- [ ] Read and acknowledge the Implementation Guide for the target phase.
- [ ] Confirm previous phase dependencies are completed.
- [ ] Verify no unapproved external libraries or AI tools are being introduced.
- [ ] Verify target architecture matches the Technical Design Specification (TDS).

**Coding Standards**
- [ ] All Python files use `snake_case`.
- [ ] All React components use `PascalCase`.
- [ ] Code is formatted strictly using project linters.
- [ ] `any` type is completely avoided in TypeScript.
- [ ] No hardcoded configuration values/secrets; environment variables used.
- [ ] SOLID principles and DRY are strictly followed.

**Backend Integrity**
- [ ] FastAPI routes contain no business logic (logic delegated to services).
- [ ] Pydantic v2 schemas used for 100% of request/response validation.
- [ ] SQLAlchemy queries use async execution (`asyncpg`).
- [ ] Alembic migration script created for any schema changes.
- [ ] Proper HTTP status codes returned (200, 201, 400, 404, 500).

**Frontend Integrity**
- [ ] Tailwind utility classes used for styling.
- [ ] Data fetching managed via React Query (no `useEffect` data fetching).
- [ ] React Server Components used by default; `'use client'` used minimally.
- [ ] UI components appropriately separated into `/components`.

**AI & Database Integrity**
- [ ] Gemini output explicitly parsed and validated using Pydantic.
- [ ] AI embedding generation is batched if applicable.
- [ ] Heavy AI processing (Parsing/Embeddings) delegated to background tasks.
- [ ] Database indexes included for new query patterns.
- [ ] N+1 queries actively prevented in SQLAlchemy relationships.

**Final Verification**
- [ ] No unrelated files modified.
- [ ] No placeholder logic left behind.
- [ ] Unit and Integration tests written/updated.
- [ ] Code compiles and local server starts.
- [ ] Feature satisfies 100% of the Phase Acceptance Criteria.
