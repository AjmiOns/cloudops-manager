# CloudOps Manager

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-12-e0234e?logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169e1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ed?logo=docker&logoColor=white)
![Status](https://img.shields.io/badge/status-in%20development-0b7a75)

A mini cloud console for tracking **projects, servers, applications, resource usage and alerts**. The repository holds both the
**web frontend** (Next.js App Router) and the **backend API** (NestJS + TypeORM + PostgreSQL). Both are containerized with Docker
Compose, ready to run on a VM.

> Academic project, CIM 2026-2027.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Roles and permissions](#roles-and-permissions)
- [Architecture](#architecture)
- [API contract](#api-contract)
- [Security](#security)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Authors](#authors)

## Features

- **Authentication**: sign-up, sign-in and sign-out. The session lasts 7 days and the user returns to the page they originally requested.
  Emails are stored in lowercase and login is limited to 5 attempts per minute per email.
  The backend signs a JWT (`id`, `email`, `fullName`, `role`, `exp`); the frontend signs its own cookie session that carries the API token.
- **Role-based access control**: three roles (admin, devops, viewer). Navigation, buttons and pages adapt to the role on the frontend, and
  every restricted action is checked again on the server by a NestJS guard (`JwtAuthGuard` + `JwtDevopsGuard` or `JwtAdminGuard`).
- **Dashboard**: server and application counters, availability, a CPU and memory chart with the 90% alert threshold, the busiest servers
  Its figures come from a single API call (`GET /dashboard`).
  and the latest alerts. Filter by environment and time range; the view refreshes itself every 15 seconds.
- **Servers**: full CRUD via REST (`GET`, `GET :id`, `POST`, `PATCH :id`, `DELETE :id`). Searchable list (name or IP) with filters for
  provider, environment and status, sorting by CPU or memory, and a detail page with the resource history. Admins and devops can create,
  edit and delete.
- **Monitoring**: per-server CPU/RAM history (`1h` / `6h` / `24h`), fleet average filtered by environment, availability per server.
  Metrics are generated every 15 s (`METRICS_INTERVAL_MS`) and deleted after 7 days.
  A scheduled NestJS job (`@nestjs/schedule`) inserts one metric per server on every tick; each value drifts gradually from the previous
  measure (at most 8 points per step, always between 0 and 100) so the charts stay readable. `isUp` is false when the server is stopped or in
  error.
- **Alerts**: incident history filtered by severity and status. Acknowledge, then resolve; the sidebar counter follows. The scheduled job
  creates an alert whenever a metric exceeds a rule's threshold, and keeps a single open alert per rule while the value stays above it.
- **Projects, teams and environments**: projects with their team, environments (dev, staging, prod) and a name/environment filter. Teams
  can be created, renamed and deleted, and members added or removed. Admin only.
- **Applications**: applications installed on a server, with version, environment and status. An application's environment must belong to
  the same project as its server. Admins and devops can create, edit and delete.
- **Alert thresholds**: CPU or memory threshold per server with a severity (`info`, `warning`, `critical`). Admins and devops.
- **Users and profile**: every user can edit their own name and password; admins list users, change roles and delete accounts.
- **Console shell**: responsive sidebar, breadcrumb, alerts bell and user menu.
- **Containerized**: PostgreSQL (persistent volume) + backend + frontend + nginx via Docker Compose.
- **Accessibility**: labelled form fields, visible focus, announced errors, status never conveyed by colour alone and reduced-motion support.

All nine domain entities have backend endpoints (see [api.md](api.md)) and a screen on the frontend.

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 16 App Router, React 19, Bootstrap 5.3, Lucide icons, `jose` (session cookie) |
| Backend | NestJS 12, TypeORM, JWT (`@nestjs/jwt` + `passport-jwt`), `@nestjs/schedule` (cron), `class-validator` (DTOs) |
| Database | PostgreSQL 16 |
| Deploy | Docker, Docker Compose |
| Testing | Vitest: 24 backend unit tests (login, roles, alerts, metrics, id limits, same-project rule) |

## Getting started

**Prerequisites:** Docker and Docker Compose for the container path; Node.js 22 + npm for local development.

### Quick start — Docker Compose (recommended)

```bash
git clone https://github.com/<your-username>/cloudops-manager.git
cd cloudops-manager

# 1. Create the backend env file and set your own secrets
cp backend/.env.example backend/.env
# Edit backend/.env: DB_PASSWORD, JWT_SECRET (a fresh random string)

# 2. Build and start the whole stack (db + backend + frontend)
docker compose up --build
```

Open <http://localhost:3000>. The database starts empty, so the **first account you create becomes ADMIN**:

1. Click **Créer un compte** on the login page.
2. Sign up with an email and a password (at least 8 characters).
3. Sign in with the same account.

Subsequent signups get the **VIEWER** role — an ADMIN can change a role later from the **Utilisateurs** page.

### Local development (hot reload, no Docker for the apps)

Still needs Docker for PostgreSQL.

```bash
# 1. Database only (Postgres on host port 5434)
cd backend
cp .env.example .env        # set DB_PASSWORD + JWT_SECRET
docker compose up -d

# 2. Backend on port 3001 — leave this terminal open
npm install
npm run start:dev

# 3. Frontend on port 3000 — in a second terminal
cd ../frontend
cp .env.example .env.local
# Edit .env.local: API_URL=http://localhost:3001, JWT_SECRET=<random>, COOKIE_SECURE=false
npm install
npm run dev
```

Open <http://localhost:3000>.

> ⚠️ **Do not run `npm run mock-api`** — it listens on port 3001, the same as the real backend. The mock (`frontend/scripts/mock-api.mjs`)
> is only for working on the frontend without the backend. Stop it before starting the backend, and stop the backend before starting the
> mock.

### Scripts

**backend/**

| Command | Description |
|---|---|
| `npm run start:dev` | NestJS watch mode on port 3001 |
| `npm run build` | Compile the NestJS app to `dist/` |
| `npm run start:prod` | Run `node dist/main.js` (production build) |
| `npm run lint` | Oxlint on `src/` |
| `npm test` | Vitest unit tests |
| `docker compose up -d` | PostgreSQL 16 on host port 5434 (local dev only) |

**frontend/**

| Command | Description |
|---|---|
| `npm run dev` | Next.js dev server on port 3000 |
| `npm run build` | Production build (`output: "standalone"`) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run mock-api` | Local fake API on port 3001 (frontend-only development) |

## Configuration

### Backend (`backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `DB_HOST` | PostgreSQL host. `db` inside Docker Compose; `localhost` for local dev | `db` / `localhost` |
| `DB_PORT` | PostgreSQL port. `5432` inside the Docker network; `5434` on the host | `5432` / `5434` |
| `DB_USER` | Database user | `cloudops` |
| `DB_PASSWORD` | Database password | a strong password |
| `DB_NAME` | Database name | `cloudops` |
| `JWT_SECRET` | Key that signs the API JWT. Required | a long random string |

### Frontend (`frontend/.env.local`)

All variables are read **on the server only**: none carries the `NEXT_PUBLIC_` prefix, so none is ever sent to the browser.

| Variable | Description | Example |
|---|---|---|
| `API_URL` | Base URL of the REST API | `http://localhost:3001` |
| `JWT_SECRET` | Key that signs the session cookie. Required in production | a long random string |
| `COOKIE_SECURE` | Set to `true` when the site is served over HTTPS | `false` |

> The frontend's `JWT_SECRET` and the backend's `JWT_SECRET` are two different secrets for two different JWTs: the frontend signs the
> session cookie, the backend signs the API token. They can (and should) be different. Restart `npm run dev` after editing `.env.local`.

## Roles and permissions

Permissions are defined once in `frontend/lib/roles` for the UI and enforced again on the backend by NestJS guards.

| Capability | Admin | DevOps | Viewer |
|---|:-:|:-:|:-:|
| View dashboard, servers, monitoring, alerts | ✅ | ✅ | ✅ |
| Create, edit and delete servers | ✅ | ✅ | ❌ |
| Acknowledge and resolve alerts | ✅ | ✅ | ❌ |
| Configure alert thresholds | ✅ | ✅ | ❌ |
| Manage applications | ✅ | ✅ | ❌ |
| Manage projects, teams and environments | ✅ | ❌ | ❌ |
| Manage users and roles | ✅ | ❌ | ❌ |

- The **first registered user is ADMIN**, the next ones are VIEWER.
- A VIEWER calling a write endpoint gets `403 Forbidden`; a missing or invalid token gets `401 Unauthorized`.

## Architecture

The browser never calls the API. Pages and Server Actions run on the Next.js server, read the session cookie and call the API with the
token it contains.

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant B as Browser
  participant N as Next.js
  participant A as NestJS
  participant DB as Postgres
  U->>B: email + password
  B->>N: Server Action (sign-in)
  N->>A: POST /auth/signin
  A->>DB: find user, check hash
  A-->>N: access_token
  Note over N: sign own cookie JWT
  N-->>B: redirect + httpOnly cookie
  B->>N: open /serveurs
  Note over N: proxy checks the cookie
  N->>A: GET /servers + Bearer token
  A->>DB: query servers
  A-->>N: servers (JSON)
  N-->>B: rendered page
```

```
cloudops-manager/
├── README.md          this file
├── api.md             the shared API contract (front ↔ back)
├── docker-compose.yml full stack: db + backend + frontend + nginx
├── infra/             nginx configuration and Terraform (AWS)
├── scripts/           seed.mjs (demo data)
├── backend/           NestJS + TypeORM + PostgreSQL
│   ├── Dockerfile
│   ├── docker-compose.yml   PostgreSQL only (local dev)
│   └── src/
│       ├── auth/             signup, signin, profile (/auth/me), JWT strategy
│       ├── jwt-auth-guard/   JwtAuthGuard (valid token)
│       ├── jwt-devops/       JwtDevopsGuard (devops or admin)
│       ├── jwt-admin/        JwtAdminGuard (admin only)
│       ├── user/             list users, change role, delete (admin)
│       ├── team/             teams and members
│       ├── project/          projects (with their team)
│       ├── environment/      environments of a project
│       ├── server/           CRUD + metrics route + view builder
│       ├── application/      applications (environment + server)
│       ├── metric/           history, fleet average, scheduled generator, 7-day cleanup
│       ├── alert-rule/       alert thresholds
│       ├── alert/            history, acknowledge/resolve, alert creation
│       ├── dashboard/        GET /dashboard summary
│       ├── common/           ParseIdPipe (id limits)
│       └── main.ts           global ValidationPipe, port 3001
└── frontend/          Next.js App Router
    ├── Dockerfile
    ├── app/           (auth) login/inscription, (console) dashboard, projets, equipes, serveurs, applications, monitoring, alertes, seuils, utilisateurs, profil
    ├── actions/       Server Actions: auth, profil, serveurs, applications, projets, equipes, seuils, alertes, utilisateurs
    ├── components/    shell, charts, badges, forms
    ├── lib/           api, auth, jwt, roles, navigation, types, format
    ├── proxy.ts       route protection
    └── scripts/       mock-api.mjs (frontend-only development)
```

Conventions:

- Server Components by default; `"use client"` only where state or effects are required.
- One API client (`frontend/lib/api.ts`) with one object per resource; a single `ApiError` type normalises backend error payloads.
- Filters live in the URL (search params), so every view can be bookmarked and shared.
- Mutations are Server Actions that revalidate the layout, so counters stay in sync.
- Backend: one feature folder per module (module, controller, service, entities, DTO), `@InjectRepository` + plain repository methods, French error messages, all the secrets from `.env`.

## API contract

The full contract is in [api.md](api.md). List endpoints return plain JSON arrays; errors follow the NestJS format
(`{ statusCode, message, error }`).

| Method and path | Roles | Description |
|---|---|---|
| `POST /auth/signup` | public | Create an account (first user = admin, next ones = viewer) |
| `POST /auth/signin` | public | Return `{ access_token }`; the token payload carries `id`, `email`, `fullName`, `role`, `exp` |
| `GET /servers` | all | Servers with `lastMetric`, `uptime`, `apps`, `applications`, `project` |
| `GET /servers/:id` | all | One server (404 if unknown) |
| `GET /servers/:id/metrics?range=1h\|6h\|24h` | all | Metric history (60 / 72 / 96 points) |
| `POST /servers` | admin, devops | Create a server |
| `PATCH /servers/:id` | admin, devops | Edit a server (partial body) |
| `DELETE /servers/:id` | admin, devops | Delete a server (409 when it has applications or alert rules; `?force=true` removes them first — metrics cascade) |
| `GET /metrics/average?range=&environment=` | all | Fleet average CPU/memory series |
| `GET /dashboard?range=&environment=` | all | Counters, capacity, top servers, latest alerts and CPU/memory series |
| `PATCH /auth/me` | all | Edit my own name and/or password |
| `GET /alerts` | all | Alerts with their server (reached through `AlertRule`) |
| `PATCH /alerts/:id/acknowledge` | admin, devops | Acknowledge an active alert (409 if not active) |
| `PATCH /alerts/:id/resolve` | admin, devops | Resolve an alert (409 if already resolved) |
| `GET /applications` · `GET /applications/:id` | all | Applications with `environment` and `server` |
| `POST /applications` · `PATCH /applications/:id` · `DELETE /applications/:id` | admin, devops | Applications CRUD |
| `GET /environments` · `GET /environments/:id` | all | Environments with `project` |
| `POST /environments` · `PATCH /environments/:id` | admin | Create / edit an environment |
| `DELETE /environments/:id` | admin | Delete (409 with count when applications exist; `?force=true` removes them first) |
| `GET /alert-rules` · `GET /alert-rules/:id` | admin, devops | Alert thresholds with `server` |
| `POST /alert-rules` · `PATCH /alert-rules/:id` | admin, devops | Create / edit a threshold |
| `DELETE /alert-rules/:id` | admin, devops | Delete (409 with count when alerts exist; `?force=true` removes them first) |
| `GET /projects` · `GET /projects/:id` | all | Projects with `team` |
| `POST /projects` · `PATCH /projects/:id` | admin | Create / edit a project |
| `DELETE /projects/:id` | admin | Delete (409 with counts when applications exist; `?force=true` removes apps → envs → project in one transaction; servers detach) |
| `GET /teams` · `GET /teams/:id` | all | Teams with `members` (no password) |
| `POST /teams` · `PATCH /teams/:id` | admin | Create / edit a team (`memberIds` replaces the members when present) |
| `DELETE /teams/:id` | admin | Delete (projects detach) |
| `GET /users` · `GET /users/:id` | admin | Users (no password) |
| `PATCH /users/:id` | admin | Change a role `{ "role": "ADMIN" \| "DEVOPS" \| "VIEWER" }` (409 on self-change) |
| `DELETE /users/:id` | admin | Delete a user (409 on self-delete; team membership rows cascade) |

Every entity of the cahier now has endpoints — nothing is left "to define". Details per route (validation, bodies, error cases) are in
[api.md](api.md) §5.

## Security

- The session is a JWT signed with `JWT_SECRET`, stored in an **httpOnly**, `SameSite=Lax` cookie: it is invisible to browser JavaScript.
- The API token and secrets stay on the server and are never exposed to client code.
- The post-login redirect only accepts same-site relative paths (no `//` and no `\`), which prevents open redirects.
- When the API answers `401` to a request carrying a token (expired token or deleted account), the session cookie is cleared and the user is
  sent back to `/login`.
- Ids in URLs and in request bodies are bounded to the PostgreSQL integer range, and server IPs are validated; invalid values get a `400`,
  never a `500`.
- Route protection and role checks are applied both in the proxy and in each page or action. **The API remains the source of truth for
  authorization** and enforces the same rules with guards.
- Passwords are hashed with **bcrypt** on the backend, never stored in clear, never returned in a response.
- Login is rate limited (`429` after 5 attempts per minute for one email), and `null` is rejected on required fields.
- Secrets are read from environment variables (`.env`), excluded through `.gitignore`; only `.env.example` is tracked.

## Roadmap

- [x] Backend — auth (signup / signin, JWT, guards), servers CRUD, metrics history, metrics average, alerts history, alert actions,
      cron-based metric generator and threshold-triggered alert creation
- [x] Backend — applications, environments, alert rules, projects, teams, users (all 9 entities + role enum have endpoints)
- [x] Frontend connected to the real NestJS API for auth, dashboard, servers, monitoring, alerts, profile
- [x] Create and edit forms for servers on the frontend (shared create/edit form with input preserved after a validation error)
- [x] Frontend screens — alert thresholds (`AlertRule`), applications, projects/teams/environments, users and roles
- [ ] Deploy on a VM with Docker Compose
- [ ] Remove the mock server (`frontend/scripts/mock-api.mjs`) once every screen is on the real API
- [x] Backend unit tests (24)
- [ ] End-to-end tests and frontend tests

## Contributing

Work happens on feature branches (for example `feature/frontend`, `feature/backend`, `feature/deploy`) and is merged through pull
requests. Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): imperative summary`, with
`feat`, `fix`, `docs`, `chore`, `build` and `refactor` as the usual types. Update `api.md` in the same pull request whenever an endpoint
or a field changes.

## Authors

- **AjmiOns** — frontend (Next.js, TypeScript migration, session, UI, dashboard and charts), Docker Compose integration, demo data
- **hamza05-dot** — backend (NestJS, TypeORM, JWT, guards, cron, Docker)
