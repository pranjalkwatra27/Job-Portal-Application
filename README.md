# Pathlit — Job Portal & Applicant Tracking System (ATS)

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-7%2B-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7.2-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![CI/CD](https://img.shields.io/badge/GitHub%20Actions-CI%2FCD-2088FF?logo=github-actions&logoColor=white)

**Pathlit** is a full-stack, role-based **Job Portal & Applicant Tracking System** built with the MERN stack (MongoDB, Express.js, React 18, Node.js), featuring an **API Gateway & Service Discovery** layer, **Redis Cache-Aside** performance optimization, **Winston + Morgan** structured logging, **Server-Sent Events (SSE)** real-time notifications, **Docker & Docker Compose** containerization, and a **GitHub Actions CI/CD** pipeline.

> **Academic Project:** Bachelor of Engineering (CSE) — BEE-II Project Proposal, **Chitkara University, Punjab**  
> **Supervisor:** Ms. Anu Thind

---

## Team Members

| S. No. | Name | Roll Number | Core Ownership |
| :---: | :--- | :---: | :--- |
| 1 | **Ayushi Upadhyay** | `2410990190` | Candidate Experience (Job Discovery, Hiring Rounds, Post-Apply Skill Test, My Applications) |
| 2 | **Pranjal Kwatra** | `2410990659` | Admin Dashboard, Core Express API Gateway, SSE Real-Time Alerts & E2E Test Suite |
| 3 | **Rupali Mangla** | `2410990702` | Recruiter ATS, Drag-and-Drop Kanban Board, Blind Hiring Mode & MongoDB Schemas |
| 4 | **Taniksha** | `2410991822` | Match % Engine, Profile Score Formula, Secure PDF Resume Uploads & JWT/RBAC Security |

---

## Key Features

### Candidate Workflow
- **Job Search & Filters:** Search by title, role, location, work mode (`Remote`, `Hybrid`, `On-site`), salary range, and experience.
- **Job Detail & Hiring Rounds:** View complete job descriptions, requirements, salary transparency, and step-by-step **Hiring Rounds** before applying.
- **Role-Based Post-Apply Skill Test:** Immediately after submitting an application, candidates take a timed, role-specific skill quiz; scores are saved directly to their application and verified skill profile.
- **My Applications:** Track live hiring status (`Applied` → `Shortlisted` → `Interview` → `Offered` / `Hired` / `Rejected`) with a 7-day response SLA.
- **Secure Profile & Resume Upload:** Upload PDF resumes (validated by MIME type and 5 MB limit) and inspect your Profile Score breakdown.

### Recruiter ATS
- **Job Management:** Create, edit, and close job openings with transparent CTC ranges and custom skill quizzes.
- **Applicant Board (Kanban & Table):** Move candidates across hiring stages with FSM transition validation, add private evaluation notes, and propose interview slots (`.ics` calendar export).
- **Blind Hiring Mode:** Mask candidate names, emails, and institutions during initial screening to reduce bias.

### Platform Admin
- **Analytics & System Health:** MongoDB `$facet` aggregation pipelines for stage conversion funnels, recruiter SLA metrics, and audit logs.
- **Job & Recruiter Approvals:** Approve or reject job postings and verify recruiter accounts (Admins moderate the platform and cannot post jobs).
- **CSV Exports:** Export users and job reports securely.

---

## Architecture & DevOps

- **API Gateway & Service Discovery** (`backend/src/middleware/apiGateway.js`, `backend/src/services/serviceRegistry.js`):
  - Attaches `X-Request-Id`, `X-Gateway`, `X-Target-Service`, and `X-Response-Time` headers to every `/api/*` request.
  - Exposes live service discovery and cache telemetry at `GET /api/gateway/services` and `GET /api/gateway/status`.
- **Structured Logging** (`backend/src/utils/logger.js`, `backend/src/middleware/loggerMiddleware.js`):
  - HTTP request logging via **Morgan** piped into **Winston** JSON transports (`backend/logs/combined.log`, `backend/logs/error.log`).
- **Redis Caching & Cache Strategies** (`backend/src/utils/cache.js`):
  - **Cache-Aside** for job listings and job details (`X-Cache: HIT | MISS`, `X-Cache-Strategy: cache-aside`) with automatic in-memory fallback when Redis is not running locally.
  - **Write-Invalidate** automatically purges `jobs:*` cache keys whenever jobs are created, updated, or deleted.
- **Docker & Docker Compose** (`docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`):
  - Multi-stage production builds for backend (`node:20-alpine`) and frontend (`nginx:1.27-alpine` with `/api` reverse proxy), orchestrated with `mongo:7.0` and `redis:7.2-alpine`.
- **CI/CD Pipeline** (`.github/workflows/ci-cd.yml`):
  - Runs backend E2E tests against live MongoDB + Redis service containers, builds the Vite frontend bundle, builds Docker images, and triggers cloud deployment webhooks on `main`.

---

## Project Structure

```text
├── .github/workflows/
│   └── ci-cd.yml                 # GitHub Actions CI/CD workflow
├── backend/
│   ├── src/
│   │   ├── config/               # MongoDB connection
│   │   ├── controllers/          # Auth, Jobs, Applications, Profile, Admin, Notifications
│   │   ├── middleware/           # API Gateway, Winston/Morgan Logger, JWT Auth, RBAC, Validation
│   │   ├── models/               # Mongoose schemas (User, CandidateProfile, Job, Application, AuditLog)
│   │   ├── routes/               # Express route modules + Gateway discovery routes
│   │   ├── scripts/              # Database seeder (seed.js) & 16-case E2E test suite (testSuite.js)
│   │   ├── services/             # Microservice registry
│   │   └── utils/                # Winston logger, Redis cache-aside helper, Multer file handler
│   ├── .env.example              # Development environment template
│   ├── .env.production.example   # Cloud production environment template
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, CommandPalette, SkillChallengeModal, KanbanPipeline
│   │   ├── context/              # AuthContext
│   │   ├── pages/                # Candidate, Recruiter, Admin, Auth, and Landing pages
│   │   └── utils/                # Role-based skill test generator
│   ├── .env.example
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

---

## Quick Start (Local Development)

### Prerequisites
- **Node.js 20+** and **npm**
- **MongoDB** running locally on `127.0.0.1:27017` (or MongoDB Atlas URI)
- **Redis** (optional locally — automatically falls back to in-memory cache if unavailable)

### 1. Configure Environment
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 2. Install Dependencies & Seed Database
```bash
npm --prefix backend install
npm --prefix frontend install
npm --prefix backend run seed
```

### 3. Run Backend & Frontend
```bash
# Terminal 1 — Backend API Gateway (http://localhost:5000)
npm --prefix backend run dev

# Terminal 2 — Frontend Vite Dev Server (http://localhost:5173)
npm --prefix frontend run dev
```

### 4. Run Automated E2E Tests
```bash
npm --prefix backend run test:e2e
```

---

## Run with Docker Compose

```bash
docker compose up --build
```
- **Frontend:** `http://localhost:5173`
- **Backend API Gateway:** `http://localhost:5000/api/health`
- **Service Discovery:** `http://localhost:5000/api/gateway/services`

---

## Demo Accounts (Quick Switch)

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Candidate** | Ayushi | `ayushi0190.becse24@chitkara.edu.in` | `Password123!` |
| **Recruiter** | Rupali | `recruiter@pathlit.local` | `Password123!` |
| **Admin** | Pranjal | `admin@pathlit.local` | `Password123!` |
