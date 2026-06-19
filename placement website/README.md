# Placement Portal

A full-stack **Placement Portal** that connects **Students**, **Recruiters (Companies)**, and **Placement Admin (College)**. It manages job postings, student profiles, applications, interview scheduling, and selection results—all in one system.

## Architecture

| Layer      | Tech                |
|-----------|----------------------|
| **Frontend** | React (Vite), React Router, Axios |
| **Backend**  | Node.js, Express.js   |
| **Database** | MySQL (Sequelize ORM) |

## Features

### Student Module
- Register & login
- Create/edit profile (name, department, CGPA, skills, graduation year)
- Upload resume (PDF/DOC)
- View available job postings
- Apply for jobs (eligibility by CGPA)
- Track application status: **Applied** → **Shortlisted** → **Selected** / Rejected

### Recruiter (Company) Module
- Register & login
- Post job openings with eligibility (min CGPA, required skills)
- View applicants per job
- Shortlist or reject candidates
- Schedule interview (date/time) when shortlisting
- Mark candidates as **Selected** after interview

### Admin (Placement Officer) Module
- Verify student and recruiter accounts
- Manage all job postings (activate/deactivate, delete)
- Monitor applications
- View **published results** (selected candidates)
- Notifications / system overview

## Flow

1. Students & recruiters **register**
2. Admin **verifies** accounts
3. Recruiters **post jobs**
4. Students **apply**
5. Recruiters **shortlist** and optionally **schedule interviews**
6. Recruiters **select** candidates
7. Admin views **results** and manages the portal

## Setup

### Prerequisites

- Node.js 18+
- MySQL 8+ (or 5.7+)

### 1. Database

Create a MySQL database:

```sql
CREATE DATABASE placement_portal;
```

### 2. Backend (server)

```bash
cd server
cp .env.example .env
# Edit .env with your MySQL credentials and JWT_SECRET
npm install
npm run dev
```

Server runs at **http://localhost:5000**. Tables are created automatically via Sequelize `sync`.

### 3. Frontend (client)

```bash
cd client
npm install
npm run dev
```

Client runs at **http://localhost:5173** and proxies `/api` to the backend.

### 4. Admin account

From the `server` folder, run:

```bash
npm run seed:admin
```

This creates an admin user: **admin@placement.edu** / **admin123**. Use it to log in and verify students/recruiters, manage jobs, and view results.

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register (student/recruiter) |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user (auth required) |
| GET | `/api/jobs` | List active jobs |
| GET | `/api/jobs?all=true` | List all jobs (admin) |
| GET | `/api/jobs/my` | Recruiter’s jobs |
| GET | `/api/jobs/:id` | Job detail |
| POST | `/api/jobs` | Create job (recruiter) |
| PUT | `/api/jobs/:id` | Update job (recruiter/admin) |
| DELETE | `/api/jobs/:id` | Delete job (recruiter/admin) |
| POST | `/api/applications` | Apply (student) |
| GET | `/api/applications/my` | My applications (student) |
| GET | `/api/applications/job/:jobId` | Applicants for job (recruiter) |
| GET | `/api/applications/selected` | All selected (admin) |
| PUT | `/api/applications/:id/status` | Update status/interview/feedback (recruiter/admin) |
| PUT | `/api/users/profile` | Update profile + resume (multipart) |
| GET | `/api/users/pending` | Pending verifications (admin) |
| PUT | `/api/users/:id/verify` | Verify user (admin) |
| GET | `/api/users/stats` | Counts (admin) |

## Environment variables (server)

| Variable     | Description           | Default          |
|-------------|------------------------|------------------|
| PORT       | Server port            | 5000             |
| JWT_SECRET | Secret for JWT         | (dev default)    |
| DB_HOST    | MySQL host             | localhost        |
| DB_PORT    | MySQL port             | 3306             |
| DB_NAME    | Database name          | placement_portal |
| DB_USER    | MySQL user             | root             |
| DB_PASSWORD| MySQL password         | (empty)          |

## License

MIT.
