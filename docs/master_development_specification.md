# Master Development Specification (MDS)
**Project Name:** RedScout AI
**Phase:** Version 1.0 (MVP for India Runs - Redrob AI Hackathon)
**Role:** AI-First Recruiter Copilot (Intelligent Candidate Discovery)

---

## 1. Executive Summary
RedScout AI is a next-generation Explainable AI Hiring Assistant designed to revolutionize candidate discovery. Moving beyond legacy exact-keyword-matching Applicant Tracking Systems (ATS), RedScout AI leverages semantic vector search and Large Language Models (LLMs) to understand the *meaning* behind job descriptions and candidate profiles. It acts as an intelligent copilot for recruiters, not only ranking candidates based on deep semantic alignment but also providing human-readable explanations for every recommendation. The MVP will be a production-quality showcase tailored for the India Runs Hackathon.

## 2. Product Vision
To empower recruiters with an AI copilot that uncovers the true potential of candidates. RedScout AI will discover "hidden gems"—highly qualified candidates who might be overlooked by traditional ATS filters due to unconventional formatting, varied terminology, or non-traditional career trajectories.

## 3. Problem Statement
Traditional hiring platforms rely heavily on boolean searches and keyword matching. This approach is fundamentally flawed because:
1. **False Negatives:** Exceptional candidates are rejected if they don't use the exact keywords (e.g., using "Vue.js" when the JD asked for "React" but the core skill is "Modern Frontend Frameworks").
2. **Lack of Context:** Keywords do not capture the depth of experience, scale of projects, or progression of a candidate's career.
3. **Black-box AI:** Existing AI ranking tools often fail to explain *why* a candidate was ranked highly, leading to a lack of trust from recruiters.

## 4. Goals
- **Semantic Understanding:** Accurately parse and semantically match JDs and Resumes.
- **Explainability:** Generate natural language justifications for candidate rankings using the Google Gemini API.
- **Hidden Talent Discovery:** Proactively highlight strong candidates who lack explicit keywords but possess high semantic overlap.
- **Hackathon Demo Excellence:** Deliver a polished, end-to-end recruiter workflow MVP that proves the concept's viability for enterprise integration.

## 5. Non-Goals
- **Generic ATS Features:** We will *not* build payroll, HR compliance, onboarding workflows, or complex permission systems.
- **Candidate-facing Portals:** This MVP is strictly a recruiter tool; there is no candidate login or job board portal.
- **Over-engineered Infrastructure:** We will not set up complex microservices or Kubernetes for the MVP. A robust modular monolith is sufficient.

## 6. User Personas
- **The Modern Recruiter (Primary):** Wants to drastically reduce time-to-hire. Needs an AI tool to surface the best 10 resumes out of 1000 and needs to trust the AI's reasoning to present these candidates to the hiring manager.

## 7. User Journey
1. **Job Creation:** Recruiter pastes a Job Description (JD). The AI extracts key requirements (skills, experience, domain).
2. **Candidate Upload:** Recruiter bulk-uploads a set of resumes (PDF/DOCX).
3. **AI Processing:** The system parses the resumes, generates embeddings, and stores them.
4. **Intelligent Retrieval:** The recruiter clicks "Discover Candidates". The system uses Vector Search to retrieve top semantic matches.
5. **Explainable Ranking:** The system displays the ranked list. The recruiter clicks on a candidate to see *why* they matched, featuring a Gemini-generated summary of strengths, gaps, and hidden potentials.
6. **Comparison:** Recruiter compares top candidates side-by-side and shortlists the final choices.

## 8. Functional Requirements
- **FR1:** The system must accept text input for Job Descriptions.
- **FR2:** The system must parse uploaded DOCX and PDF resume files.
- **FR3:** The system must convert parsed text into dense vector embeddings.
- **FR4:** The system must perform semantic similarity search to rank candidates.
- **FR5:** The system must generate natural language explanations for candidate scores.
- **FR6:** The system must identify "Hidden Gems" (high semantic score, low keyword score).
- **FR7:** The system must provide a UI for viewing and comparing candidate matches.

## 9. Non-Functional Requirements
- **Performance:** Semantic search (FAISS retrieval) must execute in < 500ms. LLM explanations can be lazy-loaded to preserve UX.
- **Scalability:** The embedding engine must be modular so it can be scaled independently if deployed to the cloud.
- **Modularity:** AI logic must be strictly decoupled from HTTP routing.
- **UX/UI:** The frontend must feel "enterprise-grade" (clean, responsive, intuitive).

## 10. Complete Feature List
1. **Workspace Dashboard:** Overview of active jobs.
2. **Job Context Engine:** AI extracts implicit and explicit requirements from the JD.
3. **Resume Parsing Pipeline:** Robust text extraction and structuring.
4. **Vector Matcher:** FAISS-backed semantic search engine.
5. **Scoring Engine:** Composite scoring (Semantic + Heuristic).
6. **Explainability Panel:** Natural language reasoning (Strengths, Gaps, Recommendations).
7. **Hidden Gem Indicator:** Visual flag for candidates with unconventional but highly relevant backgrounds.
8. **Side-by-Side Comparison:** UI for comparing two shortlisted candidates.

## 11. Product Modules
- **Frontend App:** The visual interface for the recruiter.
- **API Layer (FastAPI):** Orchestrates communication between the UI, Database, and AI Engine.
- **AI Engine (Python):** Handles all heavy lifting (Embeddings, NLP, FAISS, Gemini calls).
- **Data Persistence:** Relational database for Jobs/Candidates metadata and Vector database for embeddings.

## 12. High-Level System Architecture
```text
[ Recruiter (Web UI) ] 
         | (REST / JSON)
         v
[ FastAPI Backend ] ---> [ Relational DB (SQLite/PostgreSQL) ] (Stores Jobs, Candidate Metadata)
         |
         +---> [ AI Pipeline ]
                 |--> [ Document Parser ] (python-docx, pdfplumber)
                 |--> [ Embedding Model ] (Sentence-Transformers)
                 |--> [ Vector DB ] (FAISS - Stores Embeddings)
                 |--> [ Explainability Engine ] (Google Gemini API)
```

## 13. Technology Stack Recommendations
- **Frontend:** **Next.js (React) + Tailwind CSS + shadcn/ui**. *Reasoning:* Next.js provides a robust foundation. Tailwind and shadcn/ui allow for incredibly fast, beautiful, enterprise-looking UI development without writing custom CSS, crucial for a hackathon.
- **Backend:** **FastAPI (Python)**. *Reasoning:* High performance, native async support, automatic OpenAPI docs, and seamless integration with Python's AI/ML ecosystem.
- **Vector Search:** **FAISS (CPU version)**. *Reasoning:* Extremely fast, runs entirely in-memory or locally without requiring a separate cloud vector database instance (like Pinecone), making local MVP development and deployment much simpler.
- **LLM / GenAI:** **Google Gemini API**. *Reasoning:* Fast, large context window, highly capable of reasoning and summarization, perfectly aligning with the hackathon's track.
- **Embeddings:** **sentence-transformers (`all-MiniLM-L6-v2`)**. *Reasoning:* Lightweight, runs locally without API latency, sufficient for high-quality semantic matching in English.
- **Relational DB:** **SQLite (MVP) -> PostgreSQL (Prod)**. *Reasoning:* SQLite via SQLAlchemy is perfect for a zero-config hackathon demo while allowing trivial migration to PostgreSQL later.

## 14. Recommended Folder Structure
```text
RedScout-AI/
├── frontend/                 # Next.js web application
│   ├── src/components/       # Reusable UI components
│   ├── src/app/              # Next.js App Router pages
│   └── package.json
├── backend/                  # Current 'app' folder logic
│   ├── app/
│   │   ├── api/              # FastAPI routers (endpoints)
│   │   ├── core/             # Config, security, database setup
│   │   ├── services/         # Business logic (glue between API and AI)
│   │   ├── ai/               # AI Engine (Embeddings, FAISS, Gemini)
│   │   │   ├── parser.py
│   │   │   ├── embeddings.py
│   │   │   ├── search.py
│   │   │   └── explain.py
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic models for request/response validation
│   │   └── main.py           # FastAPI application factory
│   ├── requirements.txt
│   └── .env
├── data/                     # Sample resumes and JDs for the demo
├── docs/                     # Specifications and architectural docs
└── docker-compose.yml        # (Future) Containerization for easy deployment
```

## 15. AI Module Overview
- **`parser.py`**: Extracts raw text and structures it into JSON (Experience, Skills, Education).
- **`embeddings.py`**: Takes structured text and converts it into a 384-dimensional vector using `MiniLM`.
- **`search.py`**: Maintains the FAISS index. Given a JD vector, it returns the top-K closest candidate IDs with their cosine similarity scores.
- **`explain.py`**: Constructs a prompt for Gemini containing the JD and the candidate's resume, asking for a structured justification of why they are a fit, highlighting hidden alignments.

## 16. Business Module Overview
- **Job Management**: CRUD operations for Job Descriptions.
- **Candidate Management**: Uploading, parsing, and persisting candidate data.
- **Match Orchestration**: Tying a Job to a Candidate pool, triggering the AI engine, and caching the results.

## 17. Development Milestones
- **M1: Foundation & Data Layer:** DB schemas, API routing, and basic CRUD for Jobs/Candidates.
- **M2: The AI Core:** Document parsing, embedding generation, and FAISS integration.
- **M3: Explainability & Intelligence:** Scoring engine logic and Gemini API integration.
- **M4: The Interface:** Next.js frontend development and integration with Backend APIs.
- **M5: Polish & Demo Prep:** UI/UX refinements, bug fixing, and seeding a compelling demo dataset.

## 18. Phase-by-Phase Roadmap
- **Phase 1 (Setup):** Finalize folder structure (move Python code to `backend/`, initialize `frontend/`). Set up SQLAlchemy and Pydantic schemas.
- **Phase 2 (Ingestion Pipeline):** Implement resume upload endpoint. Write parsing logic. Integrate `sentence-transformers` to generate embeddings on upload.
- **Phase 3 (Discovery Pipeline):** Implement the FAISS search logic. Create the endpoint that accepts a Job ID and returns a ranked list of Candidates.
- **Phase 4 (Explainability):** Implement the Gemini API call. Add endpoint to request an explanation for a specific Job-Candidate pair.
- **Phase 5 (Frontend):** Build the dashboard, job view, candidate list, and explanation panels.
- **Phase 6 (Refinement):** Implement the "Hidden Gem" heuristic. Ensure end-to-end flow is robust.

## 19. Coding Standards
- **Python:** PEP8 compliant, mandatory Type Hinting, `black` for formatting, `flake8` for linting.
- **TypeScript:** Strict mode enabled, `prettier` for formatting, `eslint` for linting.
- **API Design:** RESTful principles. Clear, descriptive endpoint names. Thorough OpenAPI documentation via FastAPI.
- **Documentation:** Google-style docstrings for all AI modules.

## 20. Git Branch Strategy
- **GitHub Flow:** 
  - `main`: Always deployable.
  - `feature/<feature-name>`: For new features (e.g., `feature/faiss-integration`).
  - `fix/<bug-name>`: For bug fixes.
- **Commits:** Conventional commits (e.g., `feat: add gemini explanation engine`, `fix: parsing error on pdf`).

## 21. Definition of Done
- Feature code is written and modularized.
- Pydantic validation handles edge cases.
- Feature integrates successfully without breaking existing endpoints.
- If it's a UI feature, it must be responsive and visually aligned with the enterprise theme.
- The AI output is deterministic (where applicable) or properly temperature-controlled.

## 22. Future Scope (Post-Hackathon)
- **Multi-modal Analysis:** Parsing video interviews for soft-skills assessment.
- **Automated Outreach:** Drafting personalized outreach emails to top candidates.
- **Integration:** Webhooks to push hired candidates to HRMS systems.

---

## 🛑 Open Architectural Decisions for Next Phase
Before we begin implementation, we must align on the following:
1. **Frontend Framework Confirmation:** Will we use Next.js + shadcn/ui for the frontend, and should it live in this repository (Monorepo)? *(Recommendation: Yes, initialize `frontend/` in the root)*.
2. **Database Engine:** Will we use SQLite for the hackathon MVP to avoid database setup friction during demos? *(Recommendation: Yes, using SQLAlchemy so we can swap to PostgreSQL later if needed)*.
3. **Project Restructuring:** Should we move the existing `app/` folder into a `backend/` folder to cleanly separate it from the upcoming `frontend/` folder? *(Recommendation: Yes, standard practice for full-stack monorepos)*.

*Document Version: 1.0*
*Status: Approved as Master Development Specification*
