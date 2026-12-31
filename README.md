# SkillTrack – Student Growth and Opportunity Management Portal 🎓🚀

**SkillTrack** is a full-stack student career-growth and Database Management System (DBMS) web portal that centralizes **skills, internships, hackathons, application tracking, career goals, milestones, and calendar events** into a unified workspace backed by **MySQL**.

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Objectives](#-objectives)
- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Database Schema](#-database-schema)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
- [MySQL Database Setup](#-mysql-database-setup)
- [Running the Application](#-running-the-application)
- [Bidirectional MySQL Workbench Sync](#-bidirectional-mysql-workbench-sync)
- [API Reference](#-api-reference)
- [Screenshots](#-screenshots)
- [Contributors](#-contributors)

---

## 📖 Project Overview

Students frequently track internship deadlines, hackathon registrations, skill progress, and career goals across scattered spreadsheets, notes, and calendars. **SkillTrack** provides a centralized three-tier web portal:

- **Frontend:** A responsive React 19 + TypeScript single-page application styled with Tailwind CSS v4 and bundled with Vite 8.
- **Backend:** A lightweight Node.js HTTP REST API (`server/index.mjs`) with Zod schema validation, `bcryptjs` password hashing, and JWT `HttpOnly` cookie sessions.
- **Database:** A persistent MySQL 8.x relational database (`skilltrack`) with foreign-key relationships and **4-second live synchronization**, allowing updates made in the web UI to appear in **MySQL Workbench** and direct SQL changes in **MySQL Workbench** to reflect automatically on the website without reloading.

---

## 🎯 Objectives

- Provide a centralized portal for students to track skills, internships, hackathons, goals, milestones, and schedules.
- Implement genuine relational MySQL persistence with full **CRUD (Create, Read, Update, Delete)** operations.
- Enforce per-user data isolation and secure authentication using hashed passwords and signed JWT session cookies.
- Support real-time bidirectional synchronization between the SkillTrack web interface and MySQL Workbench for live DBMS demonstrations.

---

## ✨ Key Features

- 🔐 **Authentication & Onboarding:** Email/password registration, multi-step student onboarding, login, demo workspace login (`demo@skilltrack.app`), and logout backed by `users` and `HttpOnly` JWT cookies.
- 📊 **Interactive Dashboard:** Consolidated overview of total opportunities, active applications, tracked skills, completed goals, filterable internship cards, hackathon cards, an application status donut chart, skill progress bars, and upcoming calendar events.
- 🛠️ **Skills Management:** Create, edit, search, sort, filter, and delete skills with proficiency levels (`Beginner`, `Intermediate`, `Advanced`, `Expert`) and progress percentage tracking.
- 💼 **Internships & Hackathons Management:** Full CRUD tracking with organization, domain/theme, location, work/participation mode, required skills, deadlines, and inline status updates.
- 📌 **My Applications Tracker:** Unified Kanban board (`Saved`, `Applied`, `Under Review`, `Shortlisted`, `Interview`, `Selected`, `Rejected`, `Withdrawn`) and Table view synchronized directly with the `internships` and `hackathons` tables.
- 🎯 **Career Goals & Milestones:** Track career goals and toggle completion milestones linked through the `career_goals` → `milestones` foreign-key relationship.
- 📅 **Calendar Scheduler:** Monthly, Weekly, Daily, and Agenda views for scheduling interviews, hackathon deadlines, and study sessions (`calendar_events`).
- 🧭 **Career Roadmap & Recommendations:** Persistent roadmap step tracking (`workspace_states` JSON) and rule-based skill-matched opportunity highlights.
- 👤 **Student Profile & Settings:** Update account display name (`users.display_name`), manage profile details, and inspect your active `MySQL User ID`.
- 🔄 **Live MySQL Synchronization:** Automatic 4-second polling (`GET /api/sync`) plus focus/visibility-change refresh keeps the browser and MySQL Workbench in sync.

---

## 🧰 Technology Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Frontend Framework** | React & React DOM | `^19.0.0` | Component-based single-page application UI |
| **Language (Frontend)** | TypeScript | `^5.7.0` | Type-safe components and API contracts |
| **Build Tool & Proxy** | Vite & `@vitejs/plugin-react` | `^8.1.7` / `^6.0.0` | Dev server (`:8443`), `/api` proxy, auto-API plugin, production bundling |
| **Styling** | Tailwind CSS (`@tailwindcss/vite`) | `^4.0.0` | Utility-first CSS styling combined with custom theme CSS |
| **Backend Runtime** | Node.js (`node:http`, ESM) | `22+` | Lightweight REST API server (`:8787`) |
| **Database** | MySQL Server | `8.0.46` | Relational database (`skilltrack`) |
| **Database Driver** | `mysql2` (`mysql2/promise`) | `^3.24.6` | Pooled parameterized queries and SQL transactions |
| **Validation** | Zod | `^4.6.7` | Request payload validation |
| **Authentication** | `bcryptjs` & `jsonwebtoken` | `^3.0.3` / `^9.0.3` | Password hashing (12 rounds) and 7-day JWT session cookies |
| **Code Formatting** | `oxfmt` | `^0.76.0` | Project formatting via `npm run format` |

---

## 🏗️ System Architecture

```text
+-----------------------------------+
|      Browser (React 19 SPA)       |
|       http://localhost:8443       |
|  - CRUD Actions (src/api.ts)      |
|  - 4s Auto-Sync (/api/sync)       |
+-----------------+-----------------+
                  |  HTTP / JSON (Same-Origin Cookie)
                  v
+-----------------------------------+
|   Vite Dev Server Proxy (:8443)   |
|   Proxies /api/* -> :8787         |
+-----------------+-----------------+
                  |
                  v
+-----------------------------------+
|   Node.js REST API (:8787)        |
|        server/index.mjs           |
|  - JWT Cookie Verification        |
|  - Zod Schema Validation          |
|  - Parameterized SQL (mysql2)     |
+-----------------+-----------------+
                  |  TCP/IP (localhost:3306)
                  v
+-----------------------------------+        +---------------------------+
|      MySQL Server 8.0.46          | <----> |     MySQL Workbench       |
|       Database: skilltrack        |        |  Direct SQL & Verification|
+-----------------------------------+        +---------------------------+
```

---

## 🗄️ Database Schema

Database name: **`skilltrack`** (`InnoDB`, `utf8mb4`)

| Table Name | Primary Key | Foreign Keys | Description |
|---|---|---|---|
| `users` | `id` (`CHAR(36)`) | — | Stores user email (`UNIQUE`), display name, and bcrypt password hash |
| `skills` | `id` (`INT AUTO_INCREMENT`) | `user_id` → `users(id)` | Tracks skills, category, proficiency, progress %, and timestamps |
| `internships` | `id` (`INT AUTO_INCREMENT`) | `user_id` → `users(id)` | Tracks internship opportunities, work mode, skills required, and status |
| `hackathons` | `id` (`INT AUTO_INCREMENT`) | `user_id` → `users(id)` | Tracks hackathon events, organizer, participation mode, deadline, and status |
| `career_goals` | `id` (`INT AUTO_INCREMENT`) | `user_id` → `users(id)` | Stores career goals, priority, status, deadline, and progress % |
| `milestones` | `id` (`INT AUTO_INCREMENT`) | `goal_id` → `career_goals(id)` | Stores goal milestones linked to parent career goals |
| `calendar_events` | `id` (`INT AUTO_INCREMENT`) | `user_id` → `users(id)` | Stores scheduled event names, dates, times, categories, and descriptions |
| `workspace_states` | `user_id` (`CHAR(36)`) | `user_id` → `users(id)` (`ON DELETE CASCADE`) | Stores per-user JSON workspace preferences (roadmap steps, bookmarks, profile extras) |

---

## 📁 Project Structure

```text
SkillTrack Student Portal/
├── .env.example                 # Environment variable template
├── .mise.toml                   # Node & pnpm toolchain versions
├── index.html                   # HTML shell with #root mount element
├── package.json                 # Project scripts and dependencies
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite, Tailwind, /api proxy, and backend auto-launcher
├── public/
│   └── favicon.png              # Application icon
├── scripts/
│   └── dev-all.mjs              # Launches both backend API and Vite frontend together
├── server/
│   ├── index.mjs                # Node.js HTTP server, auth, Zod validation, and MySQL CRUD APIs
│   ├── schema.sql               # MySQL CREATE DATABASE & CREATE TABLE schema
│   └── data/
│       └── store.json           # Legacy sample seed JSON
├── sql/
│   └── workbench_verification.sql # Ready-to-run MySQL Workbench inspection & sync demo queries
└── src/
    ├── api.ts                   # Typed frontend HTTP client (/api/*)
    ├── App.tsx                  # React screens, modules, modals, tables, Kanban & 4s sync loop
    ├── index.css                # Tailwind CSS v4 import and global application styles
    ├── main.tsx                 # React entry point
    └── vite-env.d.ts            # Vite client types
```

---

## 🔧 Prerequisites

Ensure the following are installed on your machine:

- **Node.js** `v22+` (supports `--env-file=.env`) and **npm** (or **pnpm**)
- **MySQL Server** `8.0+` running on `localhost:3306`
- **MySQL Workbench** (optional, for visual inspection and live SQL demonstrations)

---

## ⚙️ Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/srushtimanjunath-059/SkillTrack-Student-Portal.git
   cd "SkillTrack Student Portal"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and update the values with your local MySQL credentials and a strong random JWT secret:
   ```bash
   # Windows PowerShell
   Copy-Item .env.example .env
   ```
   Example `.env` structure:
   ```dotenv
   API_PORT=8787
   APP_ORIGIN=http://localhost:8443
   MYSQL_URL=mysql://<username>:<password>@localhost:3306/skilltrack
   JWT_SECRET=<replace-with-a-long-random-secret>
   ```

---

## 🛢️ MySQL Database Setup

1. Ensure your MySQL Server service is running (e.g., `MySQL80` on Windows):
   ```powershell
   Get-Service MySQL80
   # If stopped:
   Start-Service MySQL80
   ```

2. Initialize the `skilltrack` database and all 8 tables by running [server/schema.sql](server/schema.sql) in MySQL Workbench (**File → Open SQL Script → Execute**) or via CLI:
   ```bash
   mysql -u root -p < server/schema.sql
   ```

3. *(Optional)* Open [sql/workbench_verification.sql](sql/workbench_verification.sql) in MySQL Workbench to inspect table counts and run live synchronization queries.

---

## ▶️ Running the Application

### Option 1: Single Command (Recommended)
Starts both the backend API (`http://localhost:8787`) and Vite frontend (`http://localhost:8443`):
```bash
npm start
```

### Option 2: Run Frontend (Auto-Starts Backend in Dev Mode)
`vite.config.ts` includes `skilltrackApiPlugin()`, which automatically starts `server/index.mjs` on port `8787` if it is not already listening:
```bash
npm run dev
```

### Option 3: Run Backend & Frontend in Separate Terminals
**Terminal 1 (Backend API):**
```bash
npm run api
```
**Terminal 2 (Frontend Vite Dev Server):**
```bash
npm run dev
```

Open your browser and visit: **`http://localhost:8443`**

### Other Useful Scripts
```bash
npm run build     # Build production assets into dist/
npm run preview   # Preview production build on port 8443
npm run format    # Format codebase using oxfmt
```

---

## 🔄 Bidirectional MySQL Workbench Sync

1. Log in to SkillTrack at `http://localhost:8443` and open **Profile** to view your active `MySQL User ID`.
2. **Frontend → MySQL Workbench:** Add, update, or delete any Skill, Internship, Hackathon, Goal, Milestone, or Calendar Event in the UI, then query the matching table in MySQL Workbench (`SELECT * FROM skills ORDER BY id DESC;`).
3. **MySQL Workbench → Frontend:** Execute `INSERT`, `UPDATE`, or `DELETE` queries in MySQL Workbench (see [sql/workbench_verification.sql](sql/workbench_verification.sql)) targeting your `user_id`. The open browser tab automatically refreshes within **4 seconds** (or immediately when focused) without requiring a manual page reload.

---

## 🔌 API Reference

All routes below are served under `/api` (proxied from `:8443/api` to `:8787/api`). Protected routes require the `skilltrack_session` JWT cookie.

| Category | Method & Endpoint | Description |
|---|---|---|
| **Health** | `GET /api/health` | Verifies API and live MySQL connection (`SELECT 1`) |
| **Auth** | `POST /api/auth/register` | Creates user in `users` + initializes `workspace_states` |
| **Auth** | `POST /api/auth/login` | Verifies credentials and sets JWT session cookie |
| **Auth** | `POST /api/auth/demo` | Signs in as the MySQL demo user (`demo@skilltrack.app`) |
| **Auth** | `POST /api/auth/logout` | Clears the JWT session cookie |
| **Auth** | `GET /api/auth/me` | Returns authenticated user profile |
| **Profile** | `PUT /api/auth/profile` | Updates `display_name` in `users` |
| **Sync** | `GET /api/sync` | Returns user profile, all 6 relational module lists, and `workspace_states` |
| **Skills** | `GET /api/skills`, `POST /api/skills`, `PUT /api/skills/:id`, `DELETE /api/skills/:id` | Full CRUD for `skills` |
| **Internships** | `GET /api/internships`, `POST /api/internships`, `PUT /api/internships/:id`, `DELETE /api/internships/:id` | Full CRUD for `internships` |
| **Hackathons** | `GET /api/hackathons`, `POST /api/hackathons`, `PUT /api/hackathons/:id`, `DELETE /api/hackathons/:id` | Full CRUD for `hackathons` |
| **Career Goals** | `GET /api/goals`, `POST /api/goals`, `PUT /api/goals/:id`, `DELETE /api/goals/:id` | Full CRUD for `career_goals` (transactional child milestone cleanup on delete) |
| **Milestones** | `GET /api/milestones`, `POST /api/milestones`, `PUT /api/milestones/:id`, `DELETE /api/milestones/:id` | Full CRUD for `milestones` joined with `career_goals` |
| **Calendar** | `GET /api/calendar`, `POST /api/calendar`, `PUT /api/calendar/:id`, `DELETE /api/calendar/:id` | Full CRUD for `calendar_events` |
| **State** | `GET /api/state`, `PUT /api/state` | Reads/updates auxiliary JSON preferences in `workspace_states` |

---

## 📸 Screenshots

> Replace the placeholder paths below with captured screenshots saved inside a `docs/screenshots/` folder before publishing.

| Screen | Preview Placeholder |
|---|---|
| **Login Page** | `![Login Page](docs/screenshots/01-login.png)` |
| **Dashboard Overview** | `![Dashboard](docs/screenshots/02-dashboard.png)` |
| **Skills Management** | `![Skills Management](docs/screenshots/03-skills.png)` |
| **Internships & Hackathons** | `![Internships](docs/screenshots/04-internships.png)` |
| **My Applications (Kanban Board)** | `![My Applications Kanban](docs/screenshots/05-applications-kanban.png)` |
| **Goals & Milestones** | `![Goals and Milestones](docs/screenshots/06-goals-milestones.png)` |
| **Calendar View** | `![Calendar View](docs/screenshots/07-calendar.png)` |
| **MySQL Workbench Sync Proof** | `![MySQL Workbench](docs/screenshots/08-mysql-workbench.png)` |

---

## 👥 Contributors

- **Srushti-717** ([GitHub](https://github.com/srushtimanjunath-059))
