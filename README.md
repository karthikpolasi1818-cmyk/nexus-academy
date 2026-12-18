<div align="center">

# NEXUS ACADEMY

### AI-powered learning. Practical skills. Exam preparation.

A full-stack education platform connecting AI-assisted learning, interactive practice, examination preparation and personal learning workspaces.

[![Live Application](https://img.shields.io/badge/Live_Application-NEXUS_Academy-06B6D4?style=for-the-badge&logo=vercel&logoColor=white)](https://nexus-academy-ten.vercel.app)
[![API Documentation](https://img.shields.io/badge/API_Documentation-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://nexus-academy-backend.vercel.app/docs)

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-AI-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)

[Explore the platform](#platform-capabilities) · [System architecture](#system-architecture) · [Local development](#local-development) · [Engineering notes](#engineering-notes)

</div>

---

## Overview

NEXUS ACADEMY is an independent AI systems engineering project designed to bring several parts of a learning workflow into one application: discover a subject, ask an AI professor, generate notes, plan a course, practice with exercises, and prepare for examinations. Its scope spans computing, engineering, science, commerce, humanities and professional development.

The project separates a Next.js frontend from a FastAPI service and uses PostgreSQL for structured data. The AI provider is configured server-side. Browser-based practice models offer an interactive learning path without requiring arbitrary executable code on the server.

| Original subject catalog | External learning resources | Interactive lab models |
| :---: | :---: | :---: |
| **562 entries across 33 departments** | **97 curated platform links** | **12 computational simulations** |

These are dataset and feature counts, not active-user metrics or independently accredited courses.

## Platform capabilities

| Module | Experience |
| --- | --- |
| [Academy & AI Professor](https://nexus-academy-ten.vercel.app) | Search course subjects, ask questions and generate course outlines |
| [Knowledge Library](https://nexus-academy-ten.vercel.app/notes) | Chapter-wise AI notes by subject and skill level |
| [Learning Studio](https://nexus-academy-ten.vercel.app/learning-v2) | Structured curriculum and study workflows |
| [Exam Preparation](https://nexus-academy-ten.vercel.app/exam-prep) | Exam catalogs, syllabus workspace and AI practice |
| [Global Exams](https://nexus-academy-ten.vercel.app/global-exams) | Examination authority references and reviewed-paper registration |
| [Mock Tests](https://nexus-academy-ten.vercel.app/advanced-exams) | Configurable examination practice, scoring and navigation |
| [Student Workspace](https://nexus-academy-ten.vercel.app/ultimate) | Account-based learner workspace and career activities |
| [Practice Platforms](https://nexus-academy-ten.vercel.app/resources) | External resources including LeetCode, HackerRank, Kaggle and virtual labs |
| [Skills Studio](https://nexus-academy-ten.vercel.app/experience/advanced) | Coding challenges, technical exercises and project practice |
| [Live Industrial Experience](https://nexus-academy-ten.vercel.app/live-labs) | Adjustable mathematical models, live computed readings, incident scenarios and run exports |
| [Document Intelligence](https://nexus-academy-ten.vercel.app/studio35) | Document extraction and learning workflows, subject to deployment limits |

## System architecture

```mermaid
flowchart LR
    U["Learner / browser"] --> F["Next.js frontend<br/>React + TypeScript"]
    F --> L["Browser practice engine<br/>Simulations + local evidence"]
    F --> P["Next.js API proxy"]
    P --> A["FastAPI backend<br/>REST + application logic"]
    A --> D[("PostgreSQL / pgvector")]
    A --> G["Google Gemini<br/>AI generation"]
    A -. "local worker workflows" .-> R[("Redis")]
    GH["GitHub main branch"] --> VF["Vercel frontend"]
    GH --> VB["Vercel backend"]
    VF -. hosts .-> F
    VB -. hosts .-> A
```

The browser executes supported practice computations and displays actual synthetic-model output. AI generation and account-dependent operations remain backend responsibilities. Redis and worker workflows are part of the local architecture; continuous workers are not assumed to run on serverless hosting.

### Technical highlights

- **API boundary:** frontend-to-backend requests through application proxy routes, with AI credentials kept on the server.
- **Configurable AI provider:** Gemini integration for learning and content-generation requests.
- **Structured data:** PostgreSQL persistence, with pgvector available for retrieval workflows.
- **Practice engine:** deterministic simulation formulas, controls, target checks, incident injection and exportable readings.
- **Examination tools:** multiple-choice, multiple-select, numerical and descriptive practice workflows.
- **Deployment:** separate frontend and backend Vercel projects connected to the GitHub repository.
- **Local development:** FastAPI and Next.js with Docker-backed database and Redis services.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js App Router, React, TypeScript, Tailwind CSS |
| Backend | Python, FastAPI, Pydantic, SQLAlchemy |
| Data | PostgreSQL, pgvector, Redis (local services) |
| AI | Google Gemini SDK; server-side configuration |
| Practice | TypeScript simulation logic and browser-based execution |
| Infrastructure | Docker Compose, GitHub, Vercel |

## Repository map

```text
nexus-academy/
├── backend/
│   ├── app/
│   │   ├── api/           # Learning, exam, account and document routes
│   │   ├── core/          # Database and service configuration
│   │   ├── models/        # Persistence models
│   │   ├── services/      # AI provider and catalog services
│   │   └── main.py       # FastAPI application entry point
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/           # Pages and API proxy routes
│   │   ├── components/    # Shared interface components
│   │   └── lib/           # Catalog and simulation logic
│   └── package.json
└── README.md
```

Key backend areas: `app/api/learning_v2.py`, `app/api/advanced_exams.py`, `app/api/ultimate.py`, `app/api/studio35.py`, and `app/services/ai_provider.py`.

## Local development

For Windows PowerShell, use Python 3.12, a Node.js version supported by the project, Git and Docker Desktop. Existing installations should preserve their current environment files and database volumes.

### 1. Clone and configure

```powershell
git clone https://github.com/karthikpolasi1818-cmyk/nexus-academy.git
cd nexus-academy
```

Prepare a local root `.env` using your own credentials. Required settings depend on the enabled backend modules; the following illustrates the established local database and provider configuration:

```dotenv
POSTGRES_PASSWORD=<your-local-database-password>
DATABASE_URL=postgresql+psycopg://nexus:<url-encoded-password>@127.0.0.1:5440/nexus_academy
REDIS_URL=redis://127.0.0.1:6380/0
AI_PROVIDER=gemini
GEMINI_API_KEY=<your-own-key>
GEMINI_MODEL=<model-available-to-your-account>
```

Set `NEXUS_BACKEND_URL=http://127.0.0.1:8000` in `frontend/.env.local`. Additional account/security or document-worker settings may be required by the enabled routes. Never commit actual secret values. Initialize any module-specific additive migrations using the repository's existing migration procedures before enabling that module.

### 2. Start the backend

From the repository root, start the existing Compose services if using the local database:

```powershell
docker compose up -d
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Local API documentation: http://127.0.0.1:8000/docs

### 3. Start the frontend

In a second PowerShell terminal:

```powershell
cd <project-folder>\frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Verification

Run these checks before releasing source changes:

```powershell
# From backend, with its virtual environment active
python -m pip check
python -m compileall -q app
Invoke-RestMethod http://127.0.0.1:8000/health
Invoke-RestMethod http://127.0.0.1:8000/ready

# From frontend
npx tsc --noEmit
npm run build
```

Production entry points:

- [Frontend](https://nexus-academy-ten.vercel.app)
- [Backend health](https://nexus-academy-backend.vercel.app/health)
- [OpenAPI documentation](https://nexus-academy-backend.vercel.app/docs)

Successful compilation or deployment alone does not establish end-to-end coverage. Exercise authenticated learner flows, AI calls, document limits and data isolation before wider releases.

## Engineering notes

- **Data and credentials:** database URLs, provider credentials, account secrets, uploaded learner documents and backups must remain outside public source control.
- **AI reliability:** generated answers and educational material may contain mistakes; verify against authoritative references.
- **Exam integrity:** AI-generated practice is not official historical exam material. Official papers and notices must come from verified sources.
- **Simulation scope:** live lab values are computed from educational models and synthetic inputs, not telemetry from industrial equipment. They do not establish professional certification.
- **Hosting boundaries:** AI calls depend on provider quota and latency. Serverless deployments impose execution and upload limits; OCR, persistent workers and specialist simulators may need separate infrastructure.
- **External learning links:** linked providers control their own availability, accounts and fees. NEXUS does not mirror their problem banks or automatically import their grades.

## Development priorities

- Improve regression testing and end-to-end user isolation tests.
- Collect learner feedback and refine existing workflows.
- Expand curated practical tasks and verified educational resources.
- Monitor AI usage, deployment failures and document processing.
- Maintain accessibility, security and database backup procedures.

## Author

**Karthik Polasi** — AI systems engineering portfolio project.

[GitHub profile](https://github.com/karthikpolasi1818-cmyk) · [Live NEXUS ACADEMY](https://nexus-academy-ten.vercel.app)

---

<div align="center">

**Learn. Practice. Build.**

[Open the platform](https://nexus-academy-ten.vercel.app) · [Explore the API](https://nexus-academy-backend.vercel.app/docs)

</div>
