<div align="center">

# 🎓 SkillTrack — Student Growth & Opportunity Management Portal 🚀

**A full-stack DBMS & career-growth portal uniting skills, internships, hackathons, application pipelines, goals, milestones, and scheduling with live MySQL Workbench synchronization.**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=000)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=fff)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?style=for-the-badge&logo=vite&logoColor=fff)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=fff)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=fff)](https://nodejs.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0.46-4479A1?style=for-the-badge&logo=mysql&logoColor=fff)](https://www.mysql.com/)
[![Zod](https://img.shields.io/badge/Zod-4.6-3E67B1?style=for-the-badge&logo=zod&logoColor=fff)](https://zod.dev/)
[![JWT](https://img.shields.io/badge/JWT-HttpOnly_Session-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=fff)](https://jwt.io/)

<br />

[Overview](#-project-overview) •
[Features](#-key-features) •
[Tech Stack](#-technology-stack) •
[Architecture](#-system-architecture) •
[Database](#-database-schema) •
[Setup](#-installation-and-setup) •
[API](#-api-reference) •
[Screenshots](#-screenshots)

</div>

---

## 📋 Table of Contents

| # | Section | Description |
|---:|---|---|
| 1 | [📖 Project Overview](#-project-overview) | Three-tier full-stack design and DBMS motivation |
| 2 | [🎯 Objectives](#-objectives) | Core academic and engineering goals |
| 3 | [✨ Key Features](#-key-features) | Implemented modules across the SkillTrack workspace |
| 4 | [🧰 Technology Stack](#-technology-stack) | Frontend, backend, security, validation, and database stack |
| 5 | [🏗️ System Architecture](#-system-architecture) | Visual Mermaid diagram and request flow |
| 6 | [🗄️ Database Schema](#-database-schema) | All 8 MySQL tables, keys, and relationships |
| 7 | [📁 Project Structure](#-project-structure) | Repository directories and file responsibilities |
| 8 | [🔧 Prerequisites](#-prerequisites) | Required local tools and runtime versions |
| 9 | [⚙️ Installation and Setup](#-installation-and-setup) | Cloning, dependencies, and environment setup |
| 10 | [🛢️ MySQL Database Setup](#-mysql-database-setup) | Initializing `skilltrack` and verification SQL scripts |
| 11 | [▶️ Running the Application](#-running-the-application) | Single-command, dev, split-terminal, and build scripts |
| 12 | [🔄 Bidirectional MySQL Workbench Sync](#-bidirectional-mysql-workbench-sync) | Live browser ↔ MySQL Workbench synchronization guide |
| 13 | [🔌 API Reference](#-api-reference) | Complete REST endpoint summary |
| 14 | [📸 Screenshots](#-screenshots) | Application & Workbench visual gallery placeholders |
| 15 | [👥 Contributors](#-contributors) | Repository author and contribution metadata |

---

## 📖 Project Overview

Students frequently track internship deadlines, hackathon registrations, skill progress, and career goals across scattered spreadsheets, notes, and calendars. **SkillTrack** replaces fragmented tools with a centralized, persistent three-tier web portal:

- **🎨 Frontend (`src/`):** A responsive **React 19 + TypeScript** single-page application styled with **Tailwind CSS v4** and served via **Vite 8** on port `8443`.
- **⚙️ Backend (`server/index.mjs`):** A lightweight native **Node.js HTTP REST API** on port `8787` featuring **Zod** payload validation, **`bcryptjs`** password hashing, and **JWT `HttpOnly` cookie sessions**.
- **🛢️ Database (`skilltrack`):** A persistent **MySQL 8.0.46** relational schema with foreign-key constraints and **4-second live synchronization**, ensuring updates made in the web UI appear immediately in **MySQL Workbench**, and direct SQL changes in **MySQL Workbench** reflect automatically in the browser without refreshing the page.

> [!NOTE]
> All CRUD operations run against parameterized `mysql2/promise` queries scoped by the authenticated user's `user_id` (`CHAR(36)` UUID), ensuring real relational persistence and multi-user isolation.

---

## 🎯 Objectives

- **Centralized Workspace:** Unify skills, internships, hackathons, application stages, career goals, milestones, and calendar schedules in one student portal.
- **Relational MySQL Persistence:** Implement genuine **CRUD (Create, Read, Update, Delete)** operations backed by InnoDB tables and foreign keys rather than temporary in-memory state.
- **Security & Isolation:** Protect user accounts with salted `bcryptjs` password hashes, signed 7-day JWT cookies, Zod input validation, and strict `user_id` filtering.
- **Live Bidirectional Sync:** Demonstrate seamless real-time synchronization between the SkillTrack web frontend and MySQL Workbench for DBMS evaluation.

---

## ✨ Key Features

| Module | Capabilities & Behavior |
|---|---|
| 🔐 **Authentication & Onboarding** | Email/password registration (`POST /api/auth/register`), 7-step student onboarding flow, login (`POST /api/auth/login`), demo workspace login (`demo@skilltrack.app`), and cookie logout. |
| 📊 **Interactive Dashboard** | Real-time KPI stat cards, filterable internship cards, upcoming hackathons, application status donut breakdown, skill progress bars, upcoming calendar events, and recent activity feed. |
| 🛠️ **Skills Management** | Full CRUD for skills with category, proficiency level (`Beginner`, `Intermediate`, `Advanced`, `Expert`), progress % bars, search, filter, and A–Z sorting. |
| 💼 **Internships & Hackathons** | Full CRUD tracking with organization/organizer, domain/theme, location, work/participation mode, required skills, deadlines, and inline status dropdowns. |
| 📌 **My Applications Tracker** | Unified 8-column **Kanban Board** (`Saved`, `Applied`, `Under Review`, `Shortlisted`, `Interview`, `Selected`, `Rejected`, `Withdrawn`) and **Table View** synced directly to `internships` and `hackathons`. |
| 🎯 **Career Goals & Milestones** | Create and manage career goals (`career_goals`) alongside interactive milestone checklists (`milestones`) linked via `goal_id` foreign keys and transactional deletes. |
| 📅 **Calendar Scheduler** | Monthly, Weekly, Daily, and Agenda views for managing interviews, registration deadlines, and study sessions persisted in `calendar_events`. |
| 🧭 **Career Roadmap & Recommendations** | Persistent career roadmap steps (`workspace_states` JSON) and rule-based skill matching across tracked opportunities. |
| 👤 **Student Profile & Settings** | Edit student display name (`users.display_name`), store extended academic links/details in workspace state, and inspect your active `MySQL User ID` for Workbench queries. |
| 🔄 **Live MySQL Synchronization** | Automatic 4-second polling (`GET /api/sync`) plus window focus and tab visibility refresh keep browser state aligned with MySQL Workbench. |

---

## 🧰 Technology Stack

### Highlighted Stack

| Tier | Technologies Used |
|---|---|
| **Frontend** | `React 19` • `TypeScript 5.7` • `Vite 8` • `Tailwind CSS v4` • `HTML5 / CSS3` |
| **Backend** | `Node.js (node:http ESM)` • `Zod 4.6` • `bcryptjs 3.0` • `jsonwebtoken 9.0` |
| **Database & Tooling** | `MySQL Server 8.0.46` • `mysql2/promise 3.24` • `MySQL Workbench` • `oxfmt 0.76` |

### Detailed Dependency Breakdown

| Layer | Technology | Version | Role in SkillTrack |
|---|---|---|---|
| **Frontend Framework** | `react`, `react-dom` | `^19.0.0` | Component-based single-page application UI ([src/App.tsx](src/App.tsx)) |
| **Language (Frontend)** | `typescript` | `^5.7.0` | Static type safety across components and API payloads ([tsconfig.json](tsconfig.json)) |
| **Build Tool & Proxy** | `vite`, `@vitejs/plugin-react` | `^8.1.7` / `^6.0.0` | Dev server (`:8443`), `/api` proxy, auto-API launcher, `dist/` bundler ([vite.config.ts](vite.config.ts)) |
| **Styling** | `tailwindcss`, `@tailwindcss/vite` | `^4.0.0` | Utility-first CSS framework paired with custom design tokens ([src/index.css](src/index.css)) |
| **Backend Runtime** | Node.js (`node:http`, `node:crypto`) | `22+` | Native ESM REST API server listening on port `8787` ([server/index.mjs](server/index.mjs)) |
| **Database Engine** | MySQL Server (`InnoDB`) | `8.0.46` | Relational database (`skilltrack`) storing all persistent student data |
| **Database Driver** | `mysql2` (`mysql2/promise`) | `^3.24.6` | Pooled parameterized SQL execution (`pool.execute`) and transactions |
| **Input Validation** | `zod` | `^4.6.7` | Strict runtime schema validation for auth and entity CRUD payloads |
| **Authentication** | `bcryptjs`, `jsonwebtoken` | `^3.0.3` / `^9.0.3` | 12-round password hashing and signed 7-day `HttpOnly` JWT cookies |
| **Code Formatting** | `oxfmt` | `^0.76.0` | Consistent codebase formatting (`npm run format`) |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    U["🎓 Student Browser<br/>React 19 + TS + Tailwind v4<br/>http://localhost:8443"]
    V["⚡ Vite Dev Server & Proxy<br/>Routes /api/* → :8787<br/>Auto-starts backend"]
    A["🧩 Node.js REST API<br/>server/index.mjs (:8787)<br/>JWT Auth • Zod • /api/sync"]
    DB[("🛢️ MySQL Server 8.0.46<br/>Schema: skilltrack<br/>localhost:3306")]
    WB["🖥️ MySQL Workbench<br/>Direct SQL Queries & Demo"]

    U <-->|"JSON / HttpOnly Cookie<br/>+ 4s Sync Polling"| V
    V <-->|"Proxied REST Calls"| A
    A <-->|"mysql2/promise Pool<br/>Parameterized SQL"| DB
    DB <-->|"TCP/IP :3306<br/>Direct CRUD & Inspection"| WB
```

> [!TIP]
> Because Vite proxies `/api/*` from port `8443` directly to port `8787`, frontend requests stay same-origin so `HttpOnly; SameSite=Lax` session cookies work cleanly without cross-origin cookie friction.

---

## 🗄️ Database Schema

**Database Name:** `skilltrack` &nbsp;|&nbsp; **Engine:** `InnoDB` &nbsp;|&nbsp; **Charset:** `utf8mb4_0900_ai_ci`

| Table Name | Primary Key | Foreign Keys | Description |
|---|---|---|---|
| `users` | `id` (`CHAR(36)`) | — | Stores unique email (`UNIQUE`), display name, `bcrypt` password hash, and timestamps |
| `skills` | `id` (`INT AUTO_INCREMENT`) | `user_id` → `users(id)` | Tracks skill name, category, proficiency, progress `%`, optional deadline/org/location |
| `internships` | `id` (`INT AUTO_INCREMENT`) | `user_id` → `users(id)` | Tracks internship title, organization, category, required skills, work mode, status, deadline |
| `hackathons` | `id` (`INT AUTO_INCREMENT`) | `user_id` → `users(id)` | Tracks hackathon title, organizer, theme, technologies, participation mode, status, deadline |
| `career_goals` | `id` (`INT AUTO_INCREMENT`) | `user_id` → `users(id)` | Stores career goal name, description, priority, status, deadline, and progress `%` |
| `milestones` | `id` (`INT AUTO_INCREMENT`) | `goal_id` → `career_goals(id)` | Stores sub-milestones linked to parent career goals |
| `calendar_events` | `id` (`INT AUTO_INCREMENT`) | `user_id` → `users(id)` | Stores event name, `DATE`, `TIME`, category, and description |
| `workspace_states` | `user_id` (`CHAR(36)`) | `user_id` → `users(id)` (`ON DELETE CASCADE`) | Stores per-user JSON preferences (roadmap steps, saved bookmarks, notification read flags, profile extras) |

---

## 📁 Project Structure

```text
SkillTrack Student Portal/
├── .env.example                    # Environment variable template
├── .mise.toml                      # Node & pnpm toolchain version pinning
├── index.html                      # Primary HTML shell with #root mount container
├── package.json                    # Scripts (start, dev, api, build, preview, format) & deps
├── tsconfig.json                   # Strict TypeScript compiler configuration
├── vite.config.ts                  # Vite 8, Tailwind v4, /api proxy & skilltrackApiPlugin
├── public/
│   └── favicon.png                 # Browser tab favicon asset
├── scripts/
│   └── dev-all.mjs                 # Concurrent launcher for backend API + Vite frontend
├── server/
│   ├── index.mjs                   # Node.js HTTP server, JWT auth, Zod validation & MySQL CRUD
│   ├── schema.sql                  # Full DDL for creating the skilltrack database & 8 tables
│   └── data/
│       └── store.json              # Legacy sample seed JSON file
├── sql/
│   └── workbench_verification.sql  # Safe-update-compatible SQL verification & demo queries
└── src/
    ├── api.ts                      # Typed frontend HTTP client wrapping /api/* endpoints
    ├── App.tsx                     # All UI screens, modals, Kanban, tables & 4s polling hook
    ├── index.css                   # Tailwind CSS v4 import and portal design system styles
    ├── main.tsx                    # React 19 entrypoint mounting <App />
    └── vite-env.d.ts               # Vite TypeScript client declarations
```

---

## 🔧 Prerequisites

Before setting up the project locally, make sure you have:

- **Node.js** `v22+` (supports `--env-file=.env`) and **npm** (or **pnpm**)
- **MySQL Server** `8.0+` running on `localhost:3306`
- **MySQL Workbench** (recommended for visual database inspection and live SQL demonstrations)

---

## ⚙️ Installation and Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/srushtimanjunath-059/SkillTrack-Student-Portal.git
   cd "SkillTrack Student Portal"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create your `.env` configuration file:**
   Copy [`.env.example`](.env.example) to `.env` and fill in your local MySQL credentials and a strong random JWT secret:
   ```powershell
   # Windows PowerShell
   Copy-Item .env.example .env
   ```
   ```dotenv
   API_PORT=8787
   APP_ORIGIN=http://localhost:8443
   MYSQL_URL=mysql://<username>:<password>@localhost:3306/skilltrack
   JWT_SECRET=<replace-with-a-long-random-secret>
   ```

---

## 🛢️ MySQL Database Setup

1. **Verify MySQL Server is running** (`MySQL80` on Windows PowerShell):
   ```powershell
   Get-Service MySQL80
   # Start if currently stopped:
   Start-Service MySQL80
   ```

2. **Initialize the `skilltrack` database and all 8 tables:**
   Run [server/schema.sql](server/schema.sql) in **MySQL Workbench** (`File → Open SQL Script → Execute`) or via the MySQL CLI:
   ```bash
   mysql -u root -p < server/schema.sql
   ```

3. **Verify tables in MySQL Workbench:**
   Open [sql/workbench_verification.sql](sql/workbench_verification.sql) in MySQL Workbench to run `SHOW TABLES;`, check row counts across all 8 tables, and execute ready-made sync queries.

---

## ▶️ Running the Application

### Option 1 — Single-Command Startup (Recommended)
Launches both the Node.js backend API (`:8787`) and Vite frontend (`:8443`) using [scripts/dev-all.mjs](scripts/dev-all.mjs):
```bash
npm start
```

### Option 2 — Frontend Dev Server (Auto-Starts Backend)
`skilltrackApiPlugin()` inside [vite.config.ts](vite.config.ts) checks port `8787` on startup and automatically spawns `server/index.mjs` if needed:
```bash
npm run dev
```

### Option 3 — Separate Terminals
```bash
# Terminal 1: Start Backend API (http://localhost:8787)
npm run api

# Terminal 2: Start Frontend Dev Server (http://localhost:8443)
npm run dev
```

Open **`http://localhost:8443`** in your browser once running.

### Additional Build & Maintenance Commands

| Command | Description |
|---|---|
| `npm run build` | Compiles optimized production bundle into `dist/` |
| `npm run preview` | Previews the production `dist/` build on port `8443` |
| `npm run format` | Formats source files using `oxfmt` |

---

## 🔄 Bidirectional MySQL Workbench Sync

| Sync Direction | How It Works | Verification Steps |
|---|---|---|
| **Website → MySQL Workbench** | Every **Add**, **Edit**, **Status Change**, **Milestone Toggle**, **Display Name Save**, and **Delete** executes `POST`/`PUT`/`DELETE` against `server/index.mjs` and commits parameterized SQL in MySQL. | Perform any change in the UI, then run `SELECT * FROM skills ORDER BY id DESC;` in MySQL Workbench. |
| **MySQL Workbench → Website** | While logged in, [src/App.tsx](src/App.tsx) polls `GET /api/sync` every **4 seconds** (plus immediately on window focus/tab switch) and diffs incoming rows without reloading the page. | Execute `INSERT`/`UPDATE`/`DELETE` in [sql/workbench_verification.sql](sql/workbench_verification.sql) using your `user_id` (visible on the **Profile** page); observe the UI update automatically within ~4 seconds. |

---

## 🔌 API Reference

All endpoints are served under `/api` (proxied from `http://localhost:8443/api` → `http://localhost:8787/api`). Protected routes authenticate via the `skilltrack_session` cookie.

| Category | Endpoints | Purpose |
|---|---|---|
| **Health** | `GET /api/health` | Verifies API uptime and live MySQL connection (`SELECT 1`) |
| **Auth** | `POST /api/auth/register` • `POST /api/auth/login` • `POST /api/auth/demo` • `POST /api/auth/logout` • `GET /api/auth/me` | Registration, bcrypt login, demo user login, cookie logout, and session restoration |
| **Profile** | `PUT /api/auth/profile` | Updates `display_name` in the `users` table |
| **Sync** | `GET /api/sync` | Fetches user profile, all 6 relational module tables, and `workspace_states` in parallel |
| **Skills** | `GET /api/skills` • `POST /api/skills` • `PUT /api/skills/:id` • `DELETE /api/skills/:id` | Full CRUD for `skills` |
| **Internships** | `GET /api/internships` • `POST /api/internships` • `PUT /api/internships/:id` • `DELETE /api/internships/:id` | Full CRUD for `internships` |
| **Hackathons** | `GET /api/hackathons` • `POST /api/hackathons` • `PUT /api/hackathons/:id` • `DELETE /api/hackathons/:id` | Full CRUD for `hackathons` |
| **Career Goals** | `GET /api/goals` • `POST /api/goals` • `PUT /api/goals/:id` • `DELETE /api/goals/:id` | Full CRUD for `career_goals` (transactional child milestone deletion) |
| **Milestones** | `GET /api/milestones` • `POST /api/milestones` • `PUT /api/milestones/:id` • `DELETE /api/milestones/:id` | Full CRUD for `milestones` joined with `career_goals` |
| **Calendar** | `GET /api/calendar` • `POST /api/calendar` • `PUT /api/calendar/:id` • `DELETE /api/calendar/:id` | Full CRUD for `calendar_events` |
| **State** | `GET /api/state` • `PUT /api/state` | Loads/saves auxiliary JSON preferences in `workspace_states` |

---

## 📸 Screenshots

> [!IMPORTANT]
> Save your captured screenshots inside a `docs/screenshots/` folder using the filenames below so the gallery renders automatically on GitHub.

| Login & Onboarding | Main Dashboard |
| :---: | :---: |
| ![Login Page](docs/screenshots/01-login.png)<br />*Authentication & Demo Login* | ![Dashboard Overview](docs/screenshots/02-dashboard.png)<br />*Analytics, Opportunities & Progress* |
| **Skills Management** | **Internships & Hackathons** |
| ![Skills Management](docs/screenshots/03-skills.png)<br />*Proficiency & Progress Tracking* | ![Internships Management](docs/screenshots/04-internships.png)<br />*Opportunity CRUD & Status Controls* |
| **My Applications (Kanban)** | **Goals & Milestones** |
| ![My Applications Kanban](docs/screenshots/05-applications-kanban.png)<br />*8-Stage Kanban Pipeline Board* | ![Goals and Milestones](docs/screenshots/06-goals-milestones.png)<br />*Goals & Linked Milestones* |
| **Calendar Scheduler** | **MySQL Workbench Sync Proof** |
| ![Calendar View](docs/screenshots/07-calendar.png)<br />*Monthly / Weekly / Daily / Agenda Views* | ![MySQL Workbench](docs/screenshots/08-mysql-workbench.png)<br />*Live Relational Tables in Workbench* |

---

## 👥 Contributors

| Contributor | Role | GitHub Profile |
|---|---|---|
| **Srushti-717** | Project Creator & Developer | [@srushtimanjunath-059](https://github.com/srushtimanjunath-059) |

---

<div align="center">

Made for student growth and DBMS excellence • [⬆️ Back to top](#-skilltrack--student-growth--opportunity-management-portal-)

</div>
