# CloudOps Manager

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952b3?logo=bootstrap&logoColor=white)
![Status](https://img.shields.io/badge/status-in%20development-0b7a75)

A mini cloud console for tracking **projects, servers, applications, resource usage and alerts**. This repository currently holds the
**web frontend**, built with the Next.js App Router. It talks to a NestJS REST API; until that API is available, a dependency-free mock
server reproduces the contract so the interface can be developed and demonstrated on its own.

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

## Features

- **Authentication**: sign-up, sign-in and sign-out. The session lasts 7 days and the user returns to the page they originally requested.
- **Role-based access control**: three roles (admin, devops, viewer). Navigation, buttons and pages adapt to the role, and every restricted
  action is checked again on the server.
- **Dashboard**: server and application counters, availability, a CPU and memory chart with the 90% alert threshold, the busiest servers
  and the latest alerts. Filter by environment and time range; the view refreshes itself every 15 seconds.
- **Servers**: searchable list (name or IP) with filters for provider, environment and status, sorting by CPU or memory, and a detail page
  with the resource history. Admins and devops can delete a server.
- **Monitoring**: latest CPU, memory and availability of every server, refreshed every 10 seconds.
- **Alerts**: incident history filtered by severity and status. Acknowledge, then resolve; the sidebar counter follows.
- **Console shell**: responsive sidebar, breadcrumb, alerts bell and user menu.
- **Accessibility**: labelled form fields, visible focus, announced errors, status never conveyed by colour alone and reduced-motion support.

Projects, applications, alert thresholds and user management are routed and access-controlled but their screens are still to come
(see the [roadmap](#roadmap)).

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 16, App Router, Server Components and Server Actions |
| Language | JavaScript (ES modules) |
| UI | React 19, Bootstrap 5.3, Lucide icons, small custom theme |
| Session | `jose` (signed JWT in an httpOnly cookie) |
| Charts | Dependency-free SVG component with hover tooltip |
| Local API | Mock server in plain Node.js (no dependencies) |

## Getting started

**Prerequisites:** Node.js 20.9 or later and npm.

```bash
git clone https://github.com/<your-username>/cloudops-manager.git
cd cloudops-manager/frontend

cp .env.example .env.local      # PowerShell: Copy-Item .env.example .env.local
npm install

npm run mock-api                # terminal 1: mock API on http://localhost:3001
npm run dev                     # terminal 2: app on http://localhost:3000
```

Open <http://localhost:3000> and sign in with one of the demo accounts served by the mock API:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@cloudops.dev` | `Admin123!` |
| DevOps | `devops@cloudops.dev` | `Devops123!` |
| Viewer | `viewer@cloudops.dev` | `Viewer123!` |

Restart `npm run dev` after any change to `.env.local`. The mock data lives in memory and resets whenever the mock server restarts.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run mock-api` | Start the mock API on port 3001 |

## Configuration

All variables are read **on the server only**: none carries the `NEXT_PUBLIC_` prefix, so none is ever sent to the browser.

| Variable | Description | Example |
|---|---|---|
| `API_URL` | Base URL of the REST API | `http://localhost:3001` |
| `JWT_SECRET` | Key that signs the session cookie. Required in production | a long random string |
| `COOKIE_SECURE` | Set to `true` when the site is served over HTTPS | `false` |

## Roles and permissions

Permissions are defined once in `frontend/lib/roles` and reused by the navigation, the pages and the Server Actions.

| Capability | Admin | DevOps | Viewer |
|---|:-:|:-:|:-:|
| View dashboard, servers, monitoring, alerts | ✅ | ✅ | ✅ |
| Create, edit and delete servers | ✅ | ✅ | ❌ |
| Acknowledge and resolve alerts | ✅ | ✅ | ❌ |
| Configure alert thresholds | ✅ | ✅ | ❌ |
| Manage applications | ✅ | ✅ | ❌ |
| Manage projects, teams and environments | ✅ | ❌ | ❌ |
| Manage users and roles | ✅ | ❌ | ❌ |

## Architecture

The browser never calls the API. Pages and Server Actions run on the server, read the session cookie and call the API with the token it
contains.

```mermaid
sequenceDiagram
  actor U as User
  participant B as Browser
  participant N as Next.js server
  participant A as REST API
  U->>B: email and password
  B->>N: Server Action (sign-in)
  N->>A: POST /auth/signin
  A-->>N: access_token (id, email, fullName, role)
  N->>N: sign own JWT (profile + access_token)
  N-->>B: redirect + httpOnly cookie
  B->>N: navigate to /serveurs
  N->>N: proxy verifies the cookie
  N->>A: GET /servers (Bearer access_token)
  A-->>N: servers
  N-->>B: rendered page
```

```
frontend/
├── app/              routes: one folder is one route
│   ├── (auth)/       public pages (sign-in, sign-up) with a split-screen layout
│   └── (console)/    authenticated pages inside the sidebar and top bar layout
├── actions/          Server Actions (auth, alerts, servers)
├── components/       shell, charts, badges, forms and other shared UI
├── lib/              API client, session, roles, navigation, types and helpers
├── proxy.js          route protection (formerly "middleware")
└── scripts/          mock API for local development
```

Conventions:

- Server Components by default; `"use client"` only where state or effects are required.
- One API client (`lib/api`) with one object per resource; a single `ApiError` type normalises backend error payloads.
- Filters live in the URL (search params), so every view can be bookmarked and shared.
- Mutations are Server Actions that revalidate the layout, so counters stay in sync.
- Status colours and usage thresholds (below 70% normal, from 70% warning, from 90% critical) are each defined in a single component.

## API contract

The frontend expects the following REST endpoints. List endpoints return plain JSON arrays and errors follow the NestJS format
(`{ statusCode, message, error }`).

| Method and path | Roles | Description |
|---|---|---|
| `POST /auth/signup` | public | Create an account (always a viewer) |
| `POST /auth/signin` | public | Return `{ access_token }`; the token payload carries `id`, `email`, `fullName`, `role` and `exp` |
| `GET /servers` | all | Servers with `lastMetric`, `uptime`, `apps` and `project` |
| `GET /servers/:id` | all | One server (404 if unknown) |
| `GET /servers/:id/metrics?range=1h\|6h\|24h` | all | Metric history |
| `DELETE /servers/:id` | admin, devops | Delete a server |
| `GET /metrics/average?range=&environment=` | all | Average CPU and memory of the fleet |
| `GET /alerts` | all | Alerts with their server |
| `PATCH /alerts/:id/acknowledge` | admin, devops | Acknowledge an active alert |
| `PATCH /alerts/:id/resolve` | admin, devops | Resolve an alert |

## Security

- The session is a JWT signed with `JWT_SECRET`, stored in an **httpOnly**, `SameSite=Lax` cookie: it is invisible to browser JavaScript.
- The API token and secrets stay on the server and are never exposed to client code.
- The post-login redirect only accepts same-site relative paths, which prevents open redirects.
- Route protection and role checks are applied both in the proxy and in each page or action. The API remains the source of truth for
  authorization and must enforce the same rules.
- Secret files (`.env*`, keys, state files) are excluded through `.gitignore`; only `.env.example` is tracked.

## Roadmap

- [ ] Create and edit forms for servers (shared create/edit form with input preserved after a validation error)
- [ ] Applications, projects with teams and environments, alert thresholds, and user and role management screens
- [ ] Connect to the real NestJS API and remove the mock server
- [ ] Automated tests (unit and end-to-end)

## Contributing

Work happens on feature branches (for example `feature/frontend`) and is merged through pull requests. Commit messages follow
[Conventional Commits](https://www.conventionalcommits.org/): `type(scope): imperative summary`, with `feat`, `fix`, `docs`, `chore`,
`build` and `refactor` as the usual types.

## Author

**Your Name**, frontend, CIM 2026-2027.
