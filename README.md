# 🚀 RedScout AI

### Explainable AI Hiring Assistant that thinks like a human recruiter.

RedScout AI is an AI-powered hiring platform that transforms unstructured resumes into structured candidate intelligence, discovers hidden talent using semantic AI, and provides transparent, explainable hiring recommendations. Built for recruiters who want faster, smarter, and more trustworthy hiring decisions.

## 🌟 Why RedScout AI?

Traditional Applicant Tracking Systems (ATS) rely heavily on keyword matching, causing highly qualified candidates to be overlooked.

RedScout AI addresses this challenge by combining Large Language Models, semantic search, explainable AI, and recruiter-friendly insights to identify the best candidates—not just the ones with the right keywords.

## ✨ Key Features

### 📄 AI Resume Intelligence
- Parse PDF and DOCX resumes into structured candidate profiles
- Extract skills, experience, education, certifications, and achievements
- Normalize inconsistent resume formats using Google Gemini

### 🎯 Explainable Candidate Matching
- AI-powered semantic candidate ranking
- Human-readable reasoning behind every recommendation
- Confidence scoring with transparent explanations
- Strength and gap analysis for every candidate

### 💎 Hidden Talent Discovery
- Identify transferable skills
- Detect overlooked experience
- Highlight growth potential
- Surface non-obvious strengths

### 🔍 Semantic Search
- FAISS-powered vector similarity search
- Sentence Transformer embeddings
- Meaning-based candidate retrieval
- Fast and relevant candidate discovery

### 📊 Recruiter Dashboard
- Hiring pipeline overview
- Candidate analytics
- Job insights
- AI processing telemetry
- System health monitoring

### 🔒 Enterprise Ready
- JWT Authentication
- Multi-tenant organization isolation
- Secure REST APIs
- Role-based access control

---

### 🏗️ System Architecture

```text
                  Resume Upload
                        │
                        ▼
               Document Processing
                        │
                        ▼
        Google Gemini Information Extraction
                        │
                        ▼
          Structured Candidate Profile
                        │
        ┌───────────────┴────────────────┐
        ▼                                ▼
 Sentence Embeddings              Hidden Talent Analysis
        │                                │
        └───────────────┬────────────────┘
                        ▼
            Explainable AI Ranking Engine
                        │
                        ▼
          Recruiter Dashboard & Insights
```

---

# 🛠️ Tech Stack

| Category | Technology |
|-----------|------------|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| State Management | Zustand |
| API Client | Axios |
| Data Fetching | TanStack Query |
| Backend | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy Async |
| AI Model | Google Gemini |
| Embeddings | Sentence Transformers |
| Vector Database | FAISS |
| Authentication | JWT |
| Migrations | Alembic |
| Deployment | Docker & Docker Compose |

---

# 📂 Project Structure

```text
RedScout-AI/
│
├── backend/          FastAPI Backend
├── frontend/         Next.js Frontend
├── docs/             Project Documentation
├── data/             Sample Datasets
├── notebooks/        Data Exploration
├── scripts/          Utility Scripts
├── outputs/          Generated Outputs
├── uploads/          Uploaded Resume Files
└── docker-compose.yml
```

---

# 🚀 Quick Start

## Clone Repository

```bash
git clone https://github.com/<your-username>/RedScout-AI.git

cd RedScout-AI
```

---

## Docker Setup (Recommended)

Create the environment file

```bash
cp .env.example .env
```

Configure:

- GOOGLE_API_KEY
- DATABASE_URL
- JWT_SECRET

Start the application

```bash
docker compose up --build -d
```

---

### Application URLs

| Service | URL |
|----------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Health Check | http://localhost:8000/api/v1/health |

---

# 💻 Local Development

## Backend

```bash
cd backend

python -m venv venv

# Windows
venv\Scripts\activate

# Linux / macOS
source venv/bin/activate

pip install -r requirements.txt

alembic upgrade head

uvicorn app.main:app --reload
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

# 🧪 Running Tests

### Backend

```bash
pytest
```

### Frontend

```bash
npm test
```

---

Deployment

| Component | Platform |
|-----------|----------|
| Frontend | Vercel |
| Backend | Railway / Render |
| Database | PostgreSQL (Neon / Supabase) |
| Containerization | Docker |

---

🎯 Why Choose RedScout AI?

| Traditional ATS | RedScout AI |
|-----------------|-------------|
| Keyword-based filtering | Semantic understanding |
| Black-box AI ranking | Explainable AI decisions |
| Misses hidden talent | Identifies transferable skills |
| Limited recruiter insights | Rich candidate intelligence |
| Static scoring | Human-like reasoning |

---

# Roadmap

- AI Interview Assistant
- Recruiter Copilot
- Email Automation
- Calendar Integration
- Team Collaboration
- Advanced Analytics
- Multi-language Resume Support
- Intelligent Hiring Reports

---

🤝 Contributing

Contributions, ideas, and feedback are always welcome.

If you'd like to improve RedScout AI, feel free to open an issue or submit a pull request.

---

👩‍💻 Developer

**D Harshita**

Passionate Full Stack Developer and AI Enthusiast, focused on building intelligent, explainable software that solves real-world problems through modern AI and scalable engineering.

---

Acknowledgements

Special thanks to the amazing open-source ecosystem powering this project.

- Google Gemini
- FastAPI
- Next.js
- PostgreSQL
- SQLAlchemy
- FAISS
- Sentence Transformers
- Tailwind CSS
- Docker

⭐ If you found this project interesting, consider giving it a Star!

Building AI-powered hiring that is transparent, explainable, and human-centric.
