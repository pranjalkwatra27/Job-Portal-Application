# Pathlit — Full Technical Notes & Syllabus Alignment Guide

**Project**: Pathlit ("Hiring, lit from both sides")  
**Engineering Stack**: React 18, Vite, Tailwind CSS (Midnight Navy & Lit Amber theme), Node.js, Express.js, MongoDB Local/Atlas (Mongoose), Multer, SSE, JWT  
**Role Architecture**: Candidate, Recruiter, Platform Administrator  

---

## 📑 Table of Contents
1. [Executive Overview & Rebranding](#1-executive-overview--rebranding)
2. [12 Signature Features Architecture](#2-12-signature-features-architecture)
3. [Complete Web Development Syllabus Alignment](#3-complete-web-development-syllabus-alignment)
   - [MongoDB & Mongoose (CRUD, Aggregations, Indexing, Middleware)](#mongodb--mongoose)
   - [React Fundamentals & Advanced Hooks](#react-fundamentals--advanced-hooks)
   - [Full-Stack Integration, JWT & Security](#full-stack-integration-jwt--security)
4. [Database Schemas & Compound Indexing Strategy](#4-database-schemas--compound-indexing-strategy)
5. [Recruitment Pipeline State Machine (FSM)](#5-recruitment-pipeline-state-machine-fsm)
6. [Multer Resume Streaming & IDOR Prevention](#6-multer-resume-streaming--idor-prevention)
7. [API Route Directory & Specifications](#7-api-route-directory--specifications)

---

## 1. Executive Overview & Rebranding

Pathlit addresses the two greatest failures of modern hiring:
1. **Candidate Ghosting**: Candidates submit hundreds of resumes into an automated screening void with zero feedback.
2. **Resume Inflation & Pedigree Bias**: Recruiters sift through AI-generated resumes that conceal true technical capabilities.

### The Pathlit Model:
```
[Candidate Workspace]                              [Recruiter Operations]
- Proctored Micro-Challenges (15-30m)              - Attach Micro-Challenges to Jobs
- Signal Score™ (0-100) Verification               - Anti-Ghosting SLA Watchdog (<48h alerts)
- Explainable Match % & Skill Gap Links            - Drag-and-Drop Kanban Board (FSM Enforced)
- Live Path View Pipeline Route                    - Blind First-Round Screening (Bias-Safe)
- Private Career Reflection Journal                - Propose 3 Calendar Slots (.ics)
- Public Dossier: /p/:username                     - Authenticated Resume Blob Streaming
         │                                                  │
         └──────────────────► [MongoDB: pathlit_db] ◄───────┘
                                    ▲
                                    │
                       [Platform Administrator]
                       - Real-Time SLA & Ghosting Rate Telemetry
                       - Multi-Tenant Job & User Directory Moderation
                       - Platform Audit Logs & Authenticated CSV Exports
```

---

## 2. 12 Signature Features Architecture

1. **Proof-of-Skill Micro-Challenges**:
   - Recruiters configure `challenge: { enabled: true, title, timeLimitMinutes, passPercentage, questions }` on jobs.
   - Candidates solve technical MCQs or code questions in `SkillChallengeModal.jsx`.
   - Results (`score`, `percentage`, `passed`, `timeTakenMinutes`) are submitted to `POST /api/applications` and stored on the `Application` document.
2. **Signal Score™**:
   - Replaces traditional profile completion % with an explainable 0–100 score:
     - Profile Completeness: 30%
     - Verified Skills from passed challenges: 40%
     - Response Rate & Engagement: 30%
   - Visualized via interactive SVG circle dial and modal `SignalScoreBreakdownModal.jsx`.
3. **Explainable Match %**:
   - Calculated via `GET /api/jobs/:id/match`.
   - Returns matching skills, missing skills, experience fit, and direct links to prep resources in `/resources`.
4. **Anti-Ghosting Guarantee**:
   - Every application receives an `slaDeadline` (`createdAt + job.slaDays`).
   - If a recruiter fails to review or transition the candidate before the deadline, `slaBreached` is flagged.
   - Breaches drop the recruiter's public `company.responsivenessScore` and remove the **"⚡ Lights On"** certification.
5. **Live Pipeline Timeline ("Path View")**:
   - `PathTimeline.jsx`: Horizontal visual stepper showing each milestone date, reviewer feedback, and live SLA countdown.
   - `KanbanPipeline.jsx`: Recruiter Kanban board supporting drag-and-drop transitions while enforcing finite state machine validity.
6. **Mandatory Salary Transparency & Market Fairness**:
   - `ctcRange.min` and `ctcRange.max` are required on all jobs.
   - Backend compares range against median of similar roles to display fairness badges ("Above Market", "Fair Market").
7. **Real-Time Notifications (Server-Sent Events)**:
   - Handled via `GET /api/notifications/stream`.
   - Broadcasts instant notifications when application stages transition or SLA warnings trigger.
8. **Recruiter Insights & Blind Screening**:
   - Recruiters can toggle Blind Hiring mode to mask candidate names, photos, and colleges, preventing unconscious bias.
9. **Interactive Interview Scheduler**:
   - Recruiter proposes 3 slots; candidate books one; both parties download RFC-compliant `.ics` calendar files.
10. **Candidate Career Journal**:
    - Private timeline on `/profile` where candidates log interview reflections and learnings.
11. **Global Command Palette (`Ctrl+K`)**:
    - High-speed keyboard modal search across jobs, applications, settings, and navigation.
12. **Public Shareable Portfolio (`/p/:username`)**:
    - Public candidate profile rendering verified skill badges, bio, and optional authenticated resume download.

---

## 3. Complete Web Development Syllabus Alignment

### MongoDB & Mongoose
- **Connection Resilience**: `backend/src/config/db.js` implements exponential backoff reconnection logic and listens for `connected`, `disconnected`, and `reconnected` events.
- **Compound ESR Indexing**: Equality, Sort, and Range rule implemented on the `Job` model:
  `jobSchema.index({ status: 1, workMode: 1, 'ctcRange.max': -1, createdAt: -1 })`
- **Text Search Indexing**: Full-text search index on `{ title: 'text', description: 'text', skills: 'text' }`.
- **Compound Unique Constraints**: `applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true })` prevents duplicate submissions at the database engine level.
- **Aggregation Pipelines (`$facet`, `$group`, `$project`)**:
  - Funnel stage analysis in `backend/src/controllers/adminController.js`:
    ```javascript
    const funnelCounts = await Application.aggregate([
      { $group: { _id: '$stage', count: { $sum: 1 } } }
    ]);
    ```
- **Error Handling**: Code `11000` duplicate key errors are trapped in `errorHandler.js` and transformed into user-friendly responses ("You have already applied for this position.").

### React Fundamentals & Advanced Hooks
- **Component Architecture**: Modular presentation and container separation (`PathTimeline`, `KanbanPipeline`, `SkillChallengeModal`, `SignalScoreBreakdownModal`, `CommandPalette`).
- **Hooks Ecosystem**:
  - `useState` & `useEffect`: Fetching job details, managing search filter states, tracking timers.
  - `useContext`: `AuthContext` provides global authentication state and manages the SSE client connection.
  - `useParams` & `useSearchParams`: URL-driven filter synchronisation (`?q=...&location=...&workMode=...`) and route parameter lookup (`/jobs/:id`, `/p/:username`).
  - `useNavigate`: Programmatic redirects after application submission and authentication.
- **Client-Side File Streaming**: Handled via `downloadAuthenticatedBlob` in `src/services/api.js` using `URL.createObjectURL(blob)` for secure resume viewing.

### Full-Stack Integration, JWT & Security
- **Stateless JWT Flow**: Issued on login/register with 7-day expiration; passed via `Authorization: Bearer <token>` in Axios interceptors.
- **Role-Based Guards**: Protected route wrapper in `App.jsx` verifying role permissions (`candidate`, `recruiter`, `admin`).
- **Security Hardening**:
  - `helmet` security headers.
  - `express-rate-limit` (10 requests per 15 minutes on `/api/auth`).
  - `express-mongo-sanitize` preventing NoSQL query injection.
  - Strict CORS origin limited to `process.env.CLIENT_URL`.

---

## 4. Database Schemas & Compound Indexing Strategy

### 1. `Job` Schema & Indexes
- Fields: `title`, `role`, `department`, `description`, `requirements`, `responsibilities`, `skills`, `location`, `workMode`, `minExp`, `maxExp`, `ctcRange: { min, max, currency, isPublic }`, `slaDays`, `challenge`, `status`, `marketFairness`.
- Compound ESR Index: `{ status: 1, workMode: 1, 'ctcRange.max': -1, createdAt: -1 }`.
- Text Index: `{ title: 'text', description: 'text', skills: 'text' }`.

### 2. `Application` Schema & Indexes
- Fields: `jobId`, `candidateId`, `stage`, `stageHistory`, `coverNote`, `resumeUrl`, `resumeFilename`, `challengeSubmission`, `matchAnalysis`, `slaDeadline`, `slaBreached`, `interviewSlots`, `selectedInterviewSlot`, `recruiterNotes`, `blindMasked`.
- Unique Compound Index: `{ jobId: 1, candidateId: 1 }`.
- Index: `{ recruiterId: 1, stage: 1, slaDeadline: 1 }`.

### 3. `CandidateProfile` Schema
- Fields: `userId`, `skills`, `verifiedSkills`, `experienceYears`, `expectedCtc`, `signalScore: { total, profileCompleteness, verifiedSkills, responsiveness }`, `careerJournal`, `resumes`, `isPublic`.

---

## 5. Recruitment Pipeline State Machine (FSM)

The pipeline enforces strict valid transitions between stages:
```
           ┌──────────────────────┐
           │       applied        │
           └──────────┬───────────┘
                      │
                      ▼
           ┌──────────────────────┐
           │     shortlisted      │
           └──────────┬───────────┘
                      │
                      ▼
           ┌──────────────────────┐
           │      interview       │
           └──────────┬───────────┘
                      │
         ┌────────────┴────────────┐
         ▼                         ▼
┌─────────────────┐       ┌─────────────────┐
│     offered     │       │    rejected     │
└─────────────────┘       └─────────────────┘
```

Rules:
- Transitions from `applied` can only go to `shortlisted` or `rejected`.
- Transitions from `shortlisted` can only go to `interview` or `rejected`.
- Transitions from `interview` can only go to `offered` or `rejected`.
- Terminal states `offered` and `rejected` cannot be moved backwards.
- Every valid transition logs entry date, reviewer ID, and feedback note to `stageHistory`.

---

## 6. Multer Resume Streaming & IDOR Prevention

### Upload Pipeline
- Saved to `backend/uploads/resumes/` (directory auto-created if missing).
- Filenames generated using `crypto.randomBytes(16).toString('hex') + '.pdf'`.
- Strict validation: MIME type must be `application/pdf`, extension must be `.pdf`, max size 5 MB.

### IDOR-Protected Streaming
- Candidates stream their own resume via `GET /api/profile/resume`.
- Assigned recruiters and admins stream candidate resumes via `GET /api/applications/:id/resume`.
- In both cases, the controller checks:
  1. Does the resume file exist on disk?
  2. Is `req.user` the candidate who owns the profile, or the recruiter assigned to the job?
  3. If unauthorized, returns `403 Forbidden`. If authorized, pipes via `fs.createReadStream` with `Content-Type: application/pdf` and `Content-Disposition: inline`.

---

## 7. API Route Directory & Specifications

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create new candidate or recruiter account |
| `POST` | `/api/auth/login` | Public | Sign in with email and password |
| `POST` | `/api/auth/demo-login` | Public | 1-Click demo authentication |
| `GET` | `/api/jobs` | Public | Faceted search with filters and sorting |
| `GET` | `/api/jobs/:id` | Public | Retrieve job details and company lights-on info |
| `GET` | `/api/jobs/:id/match` | Candidate | Compute Explainable Match % and skill gap |
| `POST` | `/api/jobs` | Recruiter | Publish new job with optional micro-challenge |
| `POST` | `/api/applications` | Candidate | Submit application with verified challenge score |
| `GET` | `/api/applications/me` | Candidate | List applications with live SLA countdowns |
| `PATCH` | `/api/applications/:id/stage` | Recruiter | Enforce FSM transition and notify candidate |
| `POST` | `/api/applications/:id/interview-slots` | Recruiter | Propose 3 calendar interview slots |
| `POST` | `/api/applications/:id/book-slot` | Candidate | Select interview slot |
| `GET` | `/api/applications/:id/ics` | Protected | Download RFC-compliant `.ics` calendar file |
| `POST` | `/api/profile/resume` | Candidate | Upload PDF resume via Multer |
| `GET` | `/api/profile/resume` | Candidate | Stream owner's verified PDF resume |
| `GET` | `/api/applications/:id/resume` | Recruiter/Admin | Stream applicant's verified PDF resume |
| `GET` | `/api/notifications/stream` | Protected | Real-time Server-Sent Events (SSE) notification stream |
| `GET` | `/api/admin/telemetry` | Admin | Fetch ghosting rate, SLA breaches, and funnel metrics |
| `GET` | `/api/admin/audit-logs` | Admin | Fetch system audit log entries |
| `GET` | `/api/admin/export/users.csv` | Admin | Stream CSV of all registered users |
| `GET` | `/api/admin/export/jobs.csv` | Admin | Stream CSV of all job requisitions |
| `GET` | `/api/public/profile/:username` | Public | Public candidate portfolio view |
