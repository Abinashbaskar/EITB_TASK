# Elephant in the Boardroom — Task Management Application

A full-stack, role-based **Task Management Application** built with **React + Vite + Tailwind CSS** on the frontend and **Node.js + Express + Sequelize ORM + PostgreSQL** on the backend.

---

## Tech Stack

- **Frontend (`Frontend/`)**: React 19, Vite 7, Tailwind CSS v4, React Router v7, Lucide React
- **Backend (`Backend/`)**: Node.js, Express 4, Sequelize ORM, PostgreSQL (`pg`), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`

---

## Project Structure

```text
EITB/
├── Backend/
│   ├── scripts/
│   │   └── init-db.js                  # Creates PostgreSQL database (supports --reset)
│   ├── src/
│   │   ├── config/database.js          # Sequelize PostgreSQL connection
│   │   ├── db/
│   │   │   ├── migrations/             # Schema migrations (users, tasks)
│   │   │   ├── migrate.js              # Migration runner
│   │   │   └── seed.js                 # Seeds Admin + Team Member accounts
│   │   ├── middleware/
│   │   │   ├── auth.js                 # JWT auth & Admin authorization guards
│   │   │   └── errorHandler.js         # Centralized Express error handling
│   │   ├── models/                     # User & Task Sequelize models + associations
│   │   ├── routes/                     # auth, users, tasks, dashboard endpoints
│   │   ├── utils/                      # ApiError helpers & response mappers
│   │   ├── app.js                      # Express app & route mounting
│   │   └── server.js                   # Server entry point
│   ├── .env.example
│   └── package.json
└── Frontend/
    ├── src/
    │   ├── assets/                     # Brand logo & static assets
    │   ├── components/                 # Layout, Sidebar, Header, KPIs, Cards, Modals
    │   ├── context/                    # AuthProvider & useAuth hook
    │   ├── data/                       # Constants, status/priority helpers, demo list
    │   ├── hooks/                      # useTaskCollection (filters, sort, pagination)
    │   ├── pages/                      # Login, Dashboard, MyTasks, AllTasks, TaskDetail, TeamMembers, Settings
    │   ├── services/taskApi.js         # Fetch client for /api/* with JWT Bearer auth
    │   └── App.jsx                     # React Router route table
    ├── vite.config.js                  # Vite config with /api proxy -> localhost:5000
    └── package.json
```

---

## Role-Based Access Control

| Capability | Admin | Team Member |
| --- | :---: | :---: |
| Log in | Yes | Yes |
| Create & assign tasks | Yes | No |
| Edit task details | Yes | No |
| Delete tasks | Yes | No |
| View tasks | All tasks | Assigned tasks only |
| Update task status | Yes | Assigned tasks only |
| Access other members' tasks | Yes | No |

---

## Getting Started

### 1. Prerequisites
- **Node.js** (v18+ recommended; built on v24.13.0)
- **PostgreSQL** running locally on port `5432`

### 2. Configure Backend Environment
Verify or copy `Backend/.env.example` to `Backend/.env`:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173

PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=admin@123
PGDATABASE=eitb_tasks

DATABASE_URL="postgresql://postgres:admin%40123@localhost:5432/eitb_tasks?schema=public"

JWT_SECRET=eitb-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
```

### 3. Install Dependencies
```bash
npm --prefix Backend install
npm --prefix Frontend install
```

### 4. Initialize, Migrate, and Seed PostgreSQL
```bash
npm --prefix Backend run db:setup
```
This runs:
1. `npm run db:init` — creates the `eitb_tasks` database if it does not exist (pass `--reset` to reset the `public` schema).
2. `npm run db:migrate` — creates `users`, `tasks`, foreign keys, indexes, and `schema_migrations`.
3. `npm run db:seed` — seeds the 5 user accounts (tasks start empty so Admin creates and assigns them manually).

### 5. Run Backend & Frontend
Open two terminals:

**Terminal 1 — Backend API (`http://localhost:5000`)**
```bash
npm --prefix Backend run dev
```

**Terminal 2 — Frontend App (`http://localhost:5173`)**
```bash
npm --prefix Frontend run dev
```

> Vite proxies `/api/*` requests from `http://localhost:5173` to `http://localhost:5000`.

---

## Seeded Accounts

All seeded accounts use the password: `Password@123`

| Name | Role | Email |
| --- | --- | --- |
| **Admin** | Admin | `admin@eitb.com` |
| **Abinash** | Team Member | `abinash@eitb.com` |
| **Test User 1** | Team Member | `testuser1@eitb.com` |
| **Test User 2** | Team Member | `testuser2@eitb.com` |
| **Test User 3** | Team Member | `testuser3@eitb.com` |

---

## Frontend Routes

- `/login` — Sign-in screen with validation and quick demo login buttons
- `/dashboard` — Role-scoped KPI cards, search/filter/sort toolbar, Kanban board (`Pending`, `In Progress`, `Completed`), and pagination
- `/my-tasks` — User-specific task listing table for assigned tasks
- `/all-tasks` — Full workspace task listing table *(Admin only)*
- `/tasks/:taskId` — Task detail view with status updates and Admin edit/delete controls
- `/team-members` — Collaborator directory and task counts *(Admin only)*
- `/settings` — Active user profile and role permissions

---

## Backend API Endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Verify server & PostgreSQL connectivity |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Authenticated | Return current authenticated user |
| `GET` | `/api/users` | Admin | List users and assigned task counts |
| `GET` | `/api/tasks` | Authenticated | Role-scoped list with search, filter, sort, pagination |
| `GET` | `/api/tasks/:id` | Authenticated | Task details (ownership enforced for Members) |
| `POST` | `/api/tasks` | Admin | Create and assign a new task |
| `PUT` / `PATCH` | `/api/tasks/:id` | Admin | Update task details |
| `PATCH` | `/api/tasks/:id/status` | Admin / Assignee | Update task status |
| `DELETE` | `/api/tasks/:id` | Admin | Delete a task |
| `GET` | `/api/dashboard/stats` | Authenticated | Role-scoped task KPI statistics |

---

## Frontend Build & Lint
```bash
npm --prefix Frontend run build
npm --prefix Frontend run lint
```
