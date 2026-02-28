# 🔐 CipherSQLStudio

> A browser-based SQL learning platform where students practice SQL queries against pre-configured assignments with real-time execution and intelligent AI hints.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Quick Start (Docker)](#-quick-start-docker)
- [Local Development Setup](#-local-development-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Reference](#api-reference)
- [Security](#security)
- [Design Decisions](#design-decisions)
- [Pre-loaded Assignments](#-pre-loaded-assignments)

---

## Project Overview

CipherSQLStudio is a full-stack web application that allows students to:

1. **Browse assignments** — View SQL challenges organized by difficulty (Easy / Medium / Hard) and topic
2. **Attempt assignments** — Write SQL queries in an embedded Monaco Editor against real PostgreSQL datasets
3. **Execute queries** — Run SELECT queries against a sandboxed PostgreSQL database and see results instantly
4. **Get AI hints** — Use Gemini 1.5 Flash to get targeted hints that guide thinking without revealing answers
5. **Track history** — Authenticated users can view and restore their past query attempts

> **Note:** This is NOT a database creation tool. Assignments and data are pre-loaded by administrators. Students only read data.

---

## Technology Stack

| Layer | Technology | Why |
|---|---|---|
| **Frontend Framework** | React 18 + Vite | Fast dev server, component model, ecosystem |
| **Styling** | Vanilla SCSS | Variables, mixins, nesting, partials |
| **Code Editor** | Monaco Editor (`@monaco-editor/react`) | VSCode-quality SQL editing in browser |
| **Backend Runtime** | Node.js + Express.js | Lightweight, perfect for REST APIs |
| **Sandbox Database** | PostgreSQL (`pg` pool) | Real SQL execution environment |
| **Persistence DB** | MongoDB + Mongoose | Flexible schema for assignments, users, attempts |
| **Authentication** | JWT (jsonwebtoken) + bcrypt | Stateless auth, secure password hashing |
| **LLM Integration** | Google Gemini 1.5 Flash | Fast, cost-effective, context-aware hints |
| **Routing** | React Router v6 | Client-side navigation |
| **HTTP Client** | Axios | Interceptors for auth token attachment |
| **Containerization** | Docker + Docker Compose | One-command production deployment |
| **Web Server** | Nginx | Serves React SPA, proxies API calls |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      BROWSER (React)                        │
│  AssignmentsPage  <->  AttemptPage  <->  Auth Pages         │
│       ^                    ^                                 │
│    Monaco Editor    Result Table + Hint Panel               │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP / REST (Axios + JWT)
                           v
┌─────────────────────────────────────────────────────────────┐
│                   EXPRESS BACKEND (Node.js)                 │
│                                                             │
│  /api/assignments  ->  assignmentController                 │
│  /api/query        ->  queryController  <->  PostgreSQL     │
│  /api/hint         ->  hintController   <->  Gemini API     │
│  /api/auth         ->  authController                       │
│                              |                              │
│                         MongoDB                             │
│              (Assignments, Users, Attempts)                 │
└─────────────────────────────────────────────────────────────┘
```

### Database Architecture

**PostgreSQL (Sandbox)** — READ-ONLY for students:
- `customers`, `products`, `orders`, `order_items` — E-commerce dataset
- `departments`, `employees`, `salaries` — HR dataset
- Pre-loaded by admin via `npm run seed`

**MongoDB (Persistence)**:
- `assignments` — Questions, schema metadata, hints context, difficulty
- `users` — Authentication records, completed assignments
- `attempts` — Query history per user per assignment

---

## Folder Structure

```
CipherSQLStudio/
├── docker-compose.yml          # Production: all 5 services
├── docker-compose.dev.yml      # Dev: databases only (hot-reload)
├── start-dev.bat               # Windows quick-start script
├── .gitignore
│
├── backend/
│   ├── Dockerfile
│   ├── .env                    # Your environment variables
│   ├── .env.example            # Template
│   ├── package.json
│   └── src/
│       ├── config/
│       │   ├── mongo.js        # MongoDB connection
│       │   └── postgres.js     # PostgreSQL connection pool
│       ├── controllers/
│       │   ├── assignmentController.js
│       │   ├── queryController.js    # Core query execution engine
│       │   ├── hintController.js     # Gemini LLM integration
│       │   └── authController.js
│       ├── middleware/
│       │   └── auth.js         # protect / optionalAuth / adminOnly
│       ├── models/
│       │   ├── Assignment.js   # MongoDB schema
│       │   ├── User.js         # MongoDB schema (bcrypt hashed passwords)
│       │   └── Attempt.js      # MongoDB schema (query history)
│       ├── routes/
│       │   ├── assignmentRoutes.js
│       │   ├── queryRoutes.js
│       │   ├── hintRoutes.js
│       │   └── authRoutes.js
│       ├── scripts/
│       │   └── seed.js         # Admin data seeder (PostgreSQL + MongoDB)
│       ├── utils/
│       │   └── querySanitizer.js # SQL security validation
│       └── server.js           # Express application entry point
│
└── frontend/
    ├── Dockerfile
    ├── nginx.conf              # Nginx SPA + API proxy config
    ├── .env                    # VITE_API_URL
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── components/
        │   └── Navbar/
        │       ├── Navbar.jsx
        │       └── Navbar.module.scss
        ├── context/
        │   └── AuthContext.jsx # Global auth state (JWT + API)
        ├── pages/
        │   ├── AssignmentsPage/  # Assignment listing + search + filters
        │   ├── AttemptPage/      # Monaco Editor + Results + Hints
        │   └── AuthPage/         # Login / Register pages
        ├── services/
        │   └── api.js            # Axios instance + interceptors
        ├── styles/
        │   ├── _variables.scss   # Design tokens
        │   ├── _mixins.scss      # SCSS utilities
        │   └── global.scss       # Global styles + animations
        ├── App.jsx               # Router + providers
        └── main.jsx              # React entry point
```

---

## 🐳 Quick Start (Docker)

The fastest way to run the entire stack with a **single command**.

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- A Google Gemini API key — [get one free at Google AI Studio](https://aistudio.google.com)

### 1. Configure Environment

The `backend/.env` file is already created. Open it and set your API key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### 2. Start Everything

```bash
# From the CipherSQLStudio root directory:
docker-compose up --build
```

This single command:
1. ✅ Starts **PostgreSQL** sandbox database
2. ✅ Starts **MongoDB** persistence database
3. ✅ Builds & starts the **Express backend** on port 5000
4. ✅ Runs the **seed script** (creates all tables + 5 SQL assignments)
5. ✅ Builds & serves the **React frontend** via Nginx on port 80

### 3. Open the App

```
http://localhost
```

### Stop

```bash
docker-compose down

# To also wipe database volumes and start fresh:
docker-compose down -v
```

---

## 💻 Local Development Setup

For development with **hot-reload**, run the databases in Docker and the apps locally.

### Prerequisites
- Node.js >= 18.x
- Docker Desktop (for the databases only)
- A Google Gemini API key

### Option A: Windows Quick Start

Double-click **`start-dev.bat`** in the project root.
It auto-installs dependencies and opens both servers in separate terminal windows.

### Option B: Manual Setup

**Step 1: Start databases via Docker**
```bash
docker-compose -f docker-compose.dev.yml up -d
# PostgreSQL on :5432, MongoDB on :27017
```

**Step 2: Start the backend**
```bash
cd backend
npm install
# Edit .env and add your GEMINI_API_KEY
npm run dev
# Backend running at http://localhost:5000
```

**Step 3: Seed the database** (first time only)
```bash
# In a separate terminal, from /backend:
npm run seed
# Creates PostgreSQL tables + inserts 5 assignments into MongoDB
```

**Step 4: Start the frontend**
```bash
cd frontend
npm install
npm run dev
# Frontend running at http://localhost:3000
```

> The Vite dev server proxies `/api` requests to `http://localhost:5000` automatically.

### Create PostgreSQL Database (without Docker)

```sql
-- In psql or pgAdmin:
CREATE DATABASE ciphersql_sandbox;
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|---|---|---|
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `PG_HOST` | PostgreSQL host | `localhost` |
| `PG_PORT` | PostgreSQL port | `5432` |
| `PG_USER` | PostgreSQL user | `postgres` |
| `PG_PASSWORD` | PostgreSQL password | `postgres` |
| `PG_DATABASE` | Sandbox database name | `ciphersql_sandbox` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/ciphersqlstudio` |
| `JWT_SECRET` | JWT signing secret | *(change in production!)* |
| `JWT_EXPIRES_IN` | Token expiration | `7d` |
| `GEMINI_API_KEY` | Google Gemini API key | **Required for AI hints** |
| `FRONTEND_URL` | CORS allowed origin | `http://localhost:3000` |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `/api` |

---

## Running the Application

### Development Mode

| Service | URL | Command |
|---|---|---|
| Frontend | http://localhost:3000 | `cd frontend && npm run dev` |
| Backend API | http://localhost:5000 | `cd backend && npm run dev` |
| API Health | http://localhost:5000/api/health | auto |
| Seed | — | `cd backend && npm run seed` |

### Production (Docker)

| Service | URL |
|---|---|
| Full App | http://localhost |
| Backend API | http://localhost:5000 |

---

## API Reference

### Assignments

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/assignments` | Optional | List all active assignments |
| `GET` | `/api/assignments/:id` | Optional | Get assignment details |
| `POST` | `/api/assignments` | Admin | Create new assignment |

Query params for `GET /api/assignments`: `difficulty` (`easy`/`medium`/`hard`), `topic` (text search)

### Query Execution

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/query/execute` | Optional | Execute a SQL SELECT query |
| `GET` | `/api/query/sampledata/:id` | Optional | Fetch table sample rows |
| `GET` | `/api/query/attempts/:id` | Required | User's query history |

**Request body for `/api/query/execute`:**
```json
{
  "assignmentId": "64abc123...",
  "sqlQuery": "SELECT name, city FROM customers LIMIT 5"
}
```

**Success response:**
```json
{
  "success": true,
  "result": {
    "rows": [{"name": "Alice Johnson", "city": "New York"}, ...],
    "fields": [{"name": "name"}, {"name": "city"}],
    "rowCount": 5,
    "executionTimeMs": 12
  }
}
```

### Hints

| Method | Endpoint | Auth | Limit |
|---|---|---|---|
| `POST` | `/api/hint` | Optional | 5 req/min |

**Request body:**
```json
{
  "assignmentId": "64abc123...",
  "currentQuery": "SELECT * FROM customers",
  "errorMessage": null
}
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create account (returns JWT) |
| `POST` | `/api/auth/login` | Login (returns JWT) |
| `GET` | `/api/auth/me` | Get current user profile |

---

## Security

### SQL Sandbox Hardening
- Only **`SELECT`** statements are permitted — all DDL and DML are blocked server-side
- Forbidden keywords regex: `DROP`, `DELETE`, `TRUNCATE`, `INSERT`, `UPDATE`, `ALTER`, `CREATE`, `GRANT`, `EXECUTE`, `COPY`
- PostgreSQL system catalogs blocked: `pg_catalog`, `information_schema`
- SQL comments stripped: `--` inline and `/* */` block comments
- Stacked queries blocked: `;` followed by another keyword
- Maximum query length: **2,000 characters**
- PostgreSQL `statement_timeout = 10,000ms` on every connection

### Rate Limiting
- Global: **100 requests / 15 minutes** per IP
- Query execution: **20 requests / minute** per IP
- AI hints: **5 requests / minute** per IP

### Authentication
- Passwords hashed with **bcrypt (12 salt rounds)**
- JWT stored in `localStorage`, sent via Bearer header
- `optionalAuth` enables extras for authenticated users without blocking guests
- `adminOnly` middleware guards privileged routes

---

## Design Decisions

### Why Two Databases?
**PostgreSQL** is what students are learning — real relational behavior, real constraints, real error messages. **MongoDB** handles document-style data (variable assignment schemas, user profiles, attempt logs) where a fixed schema would be awkward.

### Why Gemini 1.5 Flash?
Fast inference, cost-effective for educational scale, and reliable instruction-following ensures hints stay educational (no full solution leakage). Falls back gracefully to pre-written stored hints when the API is unavailable.

### Why Monaco Editor?
It's the VS Code engine — SQL syntax highlighting, autocompletion, and keyboard shortcuts out of the box. Students already know `Ctrl+Enter` to run.

### Mobile-First SCSS
Breakpoints: 320px → 641px → 1024px → 1281px. BEM naming throughout, touch targets minimum 44px.

---

## 🎯 Pre-loaded Assignments

| # | Title | Difficulty | SQL Concepts |
|---|---|---|---|
| 1 | Find Top Customers by Spending | Medium | JOIN, GROUP BY, SUM, LIMIT, WHERE |
| 2 | Product Category Revenue Report | Hard | JOIN, HAVING, COUNT DISTINCT, SUM |
| 3 | Department Salary Statistics | Easy | JOIN, AVG, MAX, COUNT, GROUP BY |
| 4 | Find Customers Without Orders | Easy | LEFT JOIN, WHERE IS NULL |
| 5 | Employees Earning Above Dept Average | Hard | Correlated Subquery, AVG, JOIN |

---

## 🧑‍💻 Developer Notes

**Add a new assignment:** Update `backend/src/scripts/seed.js` — add the assignment to the `assignments` array and its tables to `pgSeedSQL`. Run `npm run seed`.

**Change the LLM model:** Edit `backend/src/controllers/hintController.js` line with `getGenerativeModel({ model: 'gemini-1.5-flash' })`.

**Extend SQL security rules:** Modify `FORBIDDEN_PATTERNS` in `backend/src/utils/querySanitizer.js`.

**Add a new page/route:** Create the component under `frontend/src/pages/`, add it to `frontend/src/App.jsx` routes.
