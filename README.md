<div align="center">

<img src="docs/assets/banner.svg" width="100%" alt="NEXUS ACADEMY"/>

![Release](https://img.shields.io/badge/RELEASE-50.0-0284c7?style=for-the-badge)
![Status](https://img.shields.io/badge/STATUS-FINAL_RELEASE-16a34a?style=for-the-badge)
![System](https://img.shields.io/badge/SYSTEM-FULL_STACK_AI-7c3aed?style=for-the-badge)

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=flat-square&logo=googlegemini&logoColor=white)

### One Platform. Multiple Disciplines. Intelligent Learning.

[Overview](#overview) |
[Features](#core-capabilities) |
[Architecture](#system-architecture) |
[Stack](#technology-stack) |
[Installation](#local-development) |
[Author](#author)

</div>

---

## Overview

NEXUS ACADEMY is a full-stack AI-powered education platform designed for students, developers, researchers and professionals.

It combines generative artificial intelligence, structured curricula, document intelligence, semantic retrieval, assessments and personalized learning into a unified educational environment.

The project demonstrates applied AI systems engineering through the integration of large language models, modern web technologies, persistent databases and asynchronous processing infrastructure.

## Platform at a Glance

| Dimension | Capability |
|:---|:---|
| Academic coverage | 33 multidisciplinary departments |
| Learning levels | Absolute beginner to expert |
| AI engine | Google Gemini |
| Knowledge retrieval | Embeddings and pgvector |
| Document processing | PDF extraction and background workers |
| Backend | Modular FastAPI services |
| Frontend | Next.js and TypeScript |
| Infrastructure | Docker, PostgreSQL and Redis |
| Release | 50.0 - Final portfolio version |

## Core Capabilities

| Module | Description |
|:---|:---|
| AI Professor | Personalized AI tutoring and contextual explanations |
| Course Generator | AI-generated curricula and structured modules |
| Learning Workspace | Learning records, notes and progress tracking |
| Document Intelligence | PDF extraction and page-specific learning |
| Semantic Retrieval | Embeddings and vector-based document search |
| Examination Engine | Mock exams, practice questions and assessments |
| AI Notes | Structured educational content generation |
| Career Workspace | Career-oriented learning and preparation |
| Student Accounts | Authentication and private learning records |
| Background Workers | Asynchronous document processing |
| AI Streaming | Incremental generative AI responses |

## System Architecture

```mermaid
flowchart TD
    U[Students and Developers] --> F[Next.js Frontend]
    F --> P[API Proxy]
    P --> B[FastAPI Backend]

    B --> A[Authentication]
    B --> C[Learning Services]
    B --> E[Assessment Engine]
    B --> D[Document Intelligence]
    B --> G[AI Integration]

    D --> W[Background Workers]
    D --> V[Semantic Retrieval]

    A --> DB[(PostgreSQL)]
    C --> DB
    E --> DB
    W --> DB
    V --> PG[(pgvector)]
    B -.-> R[(Redis)]
    G --> LLM[Google Gemini]

    classDef frontend fill:#1d4ed8,color:#fff,stroke:#60a5fa
    classDef backend fill:#0f766e,color:#fff,stroke:#2dd4bf
    classDef ai fill:#6d28d9,color:#fff,stroke:#a78bfa
    classDef storage fill:#334155,color:#fff,stroke:#94a3b8

    class F,P frontend
    class B,A,C,E,D,W backend
    class G,V,LLM ai
    class DB,PG,R storage
```

## AI Knowledge Retrieval Pipeline

```mermaid
flowchart LR
    A[PDF Upload] --> B[Text Extraction]
    B --> C[Chunking]
    C --> D[Embeddings]
    D --> E[Vector Search]
    E --> F[Context Assembly]
    F --> G[Gemini AI]
    G --> H[Learning Response]
```

The platform provides separate document extraction and vector retrieval workflows.

## Technology Stack

| Layer | Technology |
|:---|:---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Python, FastAPI, Uvicorn |
| Generative AI | Google Gemini, Google GenAI SDK |
| Database | PostgreSQL, SQLAlchemy |
| Vector Storage | pgvector |
| Infrastructure | Docker, Docker Compose, Redis |
| Processing | Background workers, PDF extraction |
| Communication | REST APIs, JSON, AI streaming |
| Version Control | Git, GitHub |

## Academic Coverage

- Artificial Intelligence and Machine Learning
- Computer Science and Software Engineering
- Programming and Data Structures
- Data Science and Data Engineering
- Databases and Distributed Systems
- Cloud Computing, DevOps and MLOps
- Cybersecurity and Networking
- Electronics and Electrical Engineering
- Mechanical and Civil Engineering
- Robotics and Automation
- Mathematics and Natural Sciences
- Business, Finance and Management
- Research and Professional Development
- Languages, Humanities and Emerging Technologies

Course depth and generated content availability vary by subject.

## Engineering Highlights

- Large language model integration
- Retrieval-augmented generation
- Vector embeddings and semantic search
- Asynchronous document processing
- Modular REST API architecture
- Relational database design
- Authentication and access control
- Full-stack system integration
- Containerized infrastructure
- Structured AI content generation

## Repository Structure

```text
nexus-academy/
|
|-- backend/
|   |-- app/
|   |   |-- api/
|   |   |-- core/
|   |   |-- models/
|   |   |-- schemas/
|   |   |-- services/
|   |   |-- main.py
|   |   |-- worker40.py
|   |   |-- worker50.py
|   |   |-- ocr50.py
|   |-- migration_*/
|   |-- requirements.txt
|
|-- frontend/
|   |-- src/
|   |   |-- app/
|   |   |-- components/
|   |-- public/
|   |-- package.json
|
|-- generated-courses/
|-- docs/
|   |-- assets/
|-- docker-compose.yml
|-- .gitignore
|-- README.md
```

## Local Development

### Prerequisites

- Python 3.11+
- Node.js and npm
- Docker Desktop
- Git
- Google Gemini API key

### Clone

```bash
git clone https://github.com/karthikpolasi1818-cmyk/nexus-academy.git
cd nexus-academy
```

### Environment Configuration

Create a root `.env` file with your own credentials.

```env
POSTGRES_PASSWORD=your_secure_password
DATABASE_URL=postgresql+psycopg://nexus:your_secure_password@localhost:5440/nexus_academy
REDIS_URL=redis://localhost:6380/0
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=gemini-3.1-flash-lite
AI_PROVIDER=gemini
```

Never commit actual API keys or passwords.

### Infrastructure

```bash
docker compose up -d
```

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Apply the relevant database migrations before starting a fresh installation.

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### Frontend

Open a separate terminal from the project root.

```powershell
cd frontend
npm install
npm run dev
```

Background document processing requires a configured worker.
Additional migration and environment setup may be necessary.

## Local Services

| Service | Address |
|:---|:---|
| Application | http://localhost:3000 |
| Learning Workspace | http://localhost:3000/studio40 |
| Backend | http://localhost:8000 |
| Swagger API | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |
| Readiness | http://localhost:8000/ready |

## Project Status

**Version 50.0 - Final Portfolio Release**

Feature development is frozen.

This repository represents an AI systems engineering portfolio project. Comprehensive production security audits, large-scale load testing and public cloud deployment have not been completed.

AI-generated educational content should be independently verified before use in high-stakes academic or professional decisions.

---

## Author

<div align="center">

### Karthik Polasi

**AI Systems Engineering | Applied AI | Full-Stack Development**

Building intelligent software systems through artificial intelligence, data engineering, automation and scalable system design.

[![GitHub](https://img.shields.io/badge/GitHub-Karthik_Polasi-181717?style=for-the-badge&logo=github)](https://github.com/karthikpolasi1818-cmyk)

---

### NEXUS ACADEMY

*Learn intelligently. Build confidently. Master continuously.*

</div>