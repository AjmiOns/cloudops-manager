# api.md — CloudOps Manager

Shared contract between the **frontend** (Next.js, `frontend/`) and the **backend** (NestJS, `backend/`).
Keep this file at the root of the repository and always named `api.md`. If an endpoint or a field changes, update this file in the same pull request.

Source of the contract: the frontend code (`frontend/lib/api.js`, `frontend/lib/types.js`, `frontend/scripts/mock-api.mjs`).

---

## 1. Project structure

```
cloudops-manager/
├── README.md          frontend documentation (written by the frontend author)
├── api.md             this file: API contract and structure
├── frontend/          Next.js App Router
└── backend/           NestJS + TypeORM + PostgreSQL
```

### Frontend (existing)

```
frontend/
├── app/
│   ├── (auth)/        login, inscription
│   └── (console)/     alertes, applications, monitoring, profil, projets, serveurs, seuils, utilisateurs
├── actions/           Server Actions: auth.js, alertes.js, serveurs.js
├── components/        shell, charts, badges, forms
├── lib/               api.js, auth.js, jwt.js, roles.js, types.js, format.js, navigation.js
├── proxy.js           route protection
└── scripts/           mock-api.mjs (local fake API, to remove when the real API runs)
```

### Backend (planned, mirrors `code-en-classe/nest`)

```
backend/
└── src/
    ├── <feature>/
    │   ├── <feature>.module.ts
    │   ├── <feature>.controller.ts
    │   ├── <feature>.service.ts
    │   ├── entities/<name>.entity.ts
    │   └── DTO/add<Name>.dto.ts
    ├── auth/          signup, signin, JWT strategy, guards
    ├── generics/      enums (for example the role enum)
    └── main.ts        global ValidationPipe, listens on port 3001
```

Features to create: `auth`, `user`, `team`, `project`, `environment`, `server`, `application`, `metric`, `alert-rule`, `alert`.

---

## 2. General rules

| Item | Value |
|---|---|
| Base URL | `http://localhost:3001` (frontend variable `API_URL`) |
| Format | JSON |
| Authentication | `Authorization: Bearer <access_token>` |
| Public endpoints | `POST /auth/signup`, `POST /auth/signin` only |
| Lists | plain JSON arrays (no pagination, no wrapper object) |
| Dates | ISO 8601 strings, for example `2026-12-18T10:30:00.000Z` |
| Errors | NestJS format: `{ "statusCode": 400, "message": "...", "error": "Bad Request" }` |

`message` can be a string or an array of strings (class-validator).

Status codes used by the frontend: `200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`.

---

## 3. Roles

Values: `ADMIN`, `DEVOPS`, `VIEWER`. Each role includes the rights of the one before it.

| Capability | ADMIN | DEVOPS | VIEWER |
|---|:-:|:-:|:-:|
| View dashboard, servers, monitoring, alerts | yes | yes | yes |
| Create, edit, delete servers | yes | yes | no |
| Acknowledge and resolve alerts | yes | yes | no |
| Configure alert thresholds | yes | yes | no |
| Manage applications | yes | yes | no |
| Manage projects, teams, environments | yes | no | no |
| Manage users and roles | yes | no | no |

The backend enforces roles with guards. Hiding a button in the frontend is not security.

---

## 4. Endpoints

| Method and path | Roles | Success | Description |
|---|---|---|---|
| `POST /auth/signup` | public | 201 | Create an account |
| `POST /auth/signin` | public | 200 | Return the access token and returns 429 after 5 attempts per minute for one email. |
| `GET /auth/me` | all | 200 | Read my own profile |
| `PATCH /auth/me` | all | 200 | Edit my own name and/or password |
| `GET /servers` | all | 200 | List servers |
| `GET /servers/:id` | all | 200 | One server |
| `GET /servers/:id/metrics?range=1h\|6h\|24h` | all | 200 | Metric history of a server |
| `DELETE /servers/:id` | ADMIN, DEVOPS | 204 | Delete a server |
| `GET /metrics/average?range=&environment=` | all | 200 | Fleet average, as a series |
| `GET /alerts` | all | 200 | List alerts |
| `PATCH /alerts/:id/acknowledge` | ADMIN, DEVOPS | 200 | Acknowledge an active alert |
| `PATCH /alerts/:id/resolve` | ADMIN, DEVOPS | 200 | Resolve an alert |
| `POST /servers` | ADMIN, DEVOPS | 201 | Create a server |
| `PATCH /servers/:id` | ADMIN, DEVOPS | 200 | Edit a server |
| `GET /applications` | all | 200 | List applications |
| `GET /applications/:id` | all | 200 | One application |
| `POST /applications` | ADMIN, DEVOPS | 201 | Create an application |
| `PATCH /applications/:id` | ADMIN, DEVOPS | 200 | Edit an application |
| `DELETE /applications/:id` | ADMIN, DEVOPS | 204 | Delete an application |
| `GET /environments` | all | 200 | List environments |
| `GET /environments/:id` | all | 200 | One environment |
| `POST /environments` | ADMIN | 201 | Create an environment |
| `PATCH /environments/:id` | ADMIN | 200 | Edit an environment |
| `DELETE /environments/:id` | ADMIN | 204 | Delete an environment (`?force=true` to delete its applications too) |
| `GET /alert-rules` | ADMIN, DEVOPS | 200 | List alert rules |
| `GET /alert-rules/:id` | ADMIN, DEVOPS | 200 | One alert rule |
| `POST /alert-rules` | ADMIN, DEVOPS | 201 | Create an alert rule |
| `PATCH /alert-rules/:id` | ADMIN, DEVOPS | 200 | Edit an alert rule |
| `DELETE /alert-rules/:id` | ADMIN, DEVOPS | 204 | Delete an alert rule (`?force=true` to delete its alerts too) |
| `GET /projects` | all | 200 | List projects |
| `GET /projects/:id` | all | 200 | One project |
| `POST /projects` | ADMIN | 201 | Create a project |
| `PATCH /projects/:id` | ADMIN | 200 | Edit a project |
| `DELETE /projects/:id` | ADMIN | 204 | Delete a project (`?force=true` to delete the applications inside its environments too) |
| `GET /teams` | all | 200 | List teams |
| `GET /teams/:id` | all | 200 | One team |
| `POST /teams` | ADMIN | 201 | Create a team |
| `PATCH /teams/:id` | ADMIN | 200 | Edit a team (`memberIds` replaces the members when present) |
| `DELETE /teams/:id` | ADMIN | 204 | Delete a team (its projects are detached) |
| `GET /users` | ADMIN | 200 | List users |
| `GET /users/:id` | ADMIN | 200 | One user |
| `PATCH /users/:id` | ADMIN | 200 | Change a user's role |
| `DELETE /users/:id` | ADMIN | 204 | Delete a user (removes them from their teams) |
| `GET /auth/me` | all | 200 | Read my own profile |
| `PATCH /auth/me` | all | 200 | Edit my own name and/or password |

---

## 5. Details

### 5.1 `POST /auth/signup`

Request body:

```json
{ "email": "user@example.com", "fullName": "Jane Doe", "password": "Secret123!" }
```

Validation: `fullName` at least 2 characters, `email` a valid email, `password` at least 8 characters.

Response `201`: the user without the password.

```json
{ "id": 4, "email": "user@example.com", "fullName": "Jane Doe", "role": "VIEWER" }
```

Errors: `400` validation, `409` email already used.
The signup does not return a token. The user signs in afterwards.

### 5.2 `POST /auth/signin`

Request body:

```json
{ "email": "user@example.com", "password": "Secret123!" }
```

Response `200`:

```json
{ "access_token": "<jwt>" }
```

The token payload must contain: `id`, `email`, `fullName`, `role`, `exp`. The frontend session lasts 7 days.
Error: `401` wrong email or password.

### 5.3 Server object (`GET /servers`, `GET /servers/:id`)

```json
{
  "id": 1,
  "name": "web-prod-01",
  "provider": "OVH",
  "region": "eu-west-gra",
  "cpu": 4,
  "ram": 8,
  "storage": 80,
  "ip": "203.0.113.10",
  "status": "running",
  "environment": "prod",
  "uptime": 99.98,
  "project": { "id": 1, "name": "Site e-commerce" },
  "apps": { "total": 3, "running": 3 },
  "lastMetric": {
    "cpuUsage": 42,
    "ramUsage": 58,
    "isUp": true,
    "timestamp": "2026-12-18T10:30:00.000Z"
  }
}
```

- Stored fields: `id`, `name`, `provider`, `region`, `cpu`, `ram`, `storage`, `ip`, `status`.
- Computed fields: `environment`, `uptime`, `project`, `apps`, `lastMetric`.
- `status` values: `running`, `stopped`, `maintenance`, `error`.
- `cpu` is the number of vCPU, `ram` and `storage` are in GB.
- `cpuUsage` and `ramUsage` are percentages from 0 to 100.
- `404` when the id does not exist. `DELETE` returns `403` when the role is `VIEWER`.

### 5.4 `GET /servers/:id/metrics?range=1h|6h|24h`

Array of metrics, oldest first:

```json
[
  { "id": 1, "cpuUsage": 42.3, "ramUsage": 58.1, "isUp": true, "timestamp": "2026-12-18T09:31:00.000Z" }
]
```

| `range` | Points | Step |
|---|---|---|
| `1h` | 60 | 1 minute |
| `6h` | 72 | 5 minutes |
| `24h` | 96 | 15 minutes |

Default when `range` is missing: `1h`.

### 5.5 `GET /metrics/average?range=&environment=`

Same shape as 5.4 (array of `{ id, cpuUsage, ramUsage, isUp, timestamp }`), but each point is the **average of all servers** at that moment.
`environment` is optional: `dev`, `staging` or `prod`. Without it, all servers are used.
The name says "average", but it returns a series over time, because the dashboard draws a chart.

### 5.6 Alert object (`GET /alerts`)

```json
{
  "id": 1,
  "severity": "critical",
  "status": "active",
  "message": "CPU above 90% for 5 minutes",
  "createdAt": "2026-12-18T10:28:00.000Z",
  "server": { "id": 5, "name": "db-prod-01"}
}
```

- `severity` values: `info`, `warning`, `critical`.
- `status` values: `active`, `acknowledged`, `resolved`.
- `server` is reached through `AlertRule` (an `Alert` has no direct link to a server).

### 5.7 Alert actions

- `PATCH /alerts/:id/acknowledge`: allowed only when `status` is `active`, otherwise `409`. Result: `status = acknowledged`.
- `PATCH /alerts/:id/resolve`: allowed when `status` is not `resolved`, otherwise `409`. Result: `status = resolved`.
- Both return the updated alert. `404` when unknown id, `403` for `VIEWER`.

---
### 5.8 `POST /servers`

Request body:

```json
{
  "name": "web-prod-03",
  "provider": "OVH",
  "region": "eu-west-gra",
  "cpu": 4,
  "ram": 16,
  "storage": 100,
  "ip": "203.0.113.20",
  "status": "running",
  "projectId": 1
}
```

Validation: `name`, `provider`, `region`, `ip` non-empty strings; `cpu`, `ram`, `storage` positive integers; `status` one of `running`, `stopped`, `maintenance`, `error`; `projectId` optional positive integer.

Response `201`: the server view (§5.3), with `applications: []` and no `lastMetric` yet.
Errors: `400` validation, `401` no token, `403` not ADMIN/DEVOPS, `404` project id unknown.

### 5.9 `PATCH /servers/:id`

Request body: same fields, all optional:

```json
{ "status": "maintenance" }
```

Response `200`: the updated server view.
Errors: `400`, `401`, `403`, `404` (server id or project id unknown).


### 5.10 Application object (`GET /applications`, `GET /applications/:id`)

```json
{
  "id": 1,
  "name": "shop",
  "version": "1.0.0",
  "status": "running",
  "environment": { "id": 1, "name": "Production EU", "type": "prod" },
  "server": { "id": 2, "name": "web-01" }
}
```

- `status` values: `running`, `stopped`, `maintenance`, `error` (approved values).
- `environment.type` values: `dev`, `staging`, `prod`.
- `404` when the id does not exist. `DELETE` returns `403` when the role is `VIEWER`.

### 5.11 `POST /applications`

Request body:

```json
{
  "name": "shop",
  "version": "1.0.0",
  "status": "running",
  "environmentId": 1,
  "serverId": 2
}
```

Validation: `name` and `version` non-empty strings; `status` one of `running`, `stopped`, `maintenance`, `error`; `environmentId` and `serverId` positive integers.

Response `201`: the application view (§5.10).
Errors: `400` validation, `401` no token, `403` not ADMIN/DEVOPS, `404` environment id or server id unknown.

### 5.12 `PATCH /applications/:id`

Request body: same fields, all optional.

```json
{ "version": "1.0.1", "status": "maintenance" }
```

Response `200`: the updated application view.
Errors: `400`, `401`, `403`, `404` (application id, environment id or server id unknown).

### 5.13 Environment object (`GET /environments`, `GET /environments/:id`)

```json
{
  "id": 1,
  "name": "Production EU",
  "type": "prod",
  "project": { "id": 1, "name": "Site e-commerce" }
}
```

- `type` values: `dev`, `staging`, `prod` (approved values).
- `project` is `null` when the environment is not attached to a project.
- `404` when the id does not exist. `DELETE` returns `403` for VIEWER and DEVOPS (ADMIN only).

### 5.14 `POST /environments`

Request body:

```json
{
  "name": "Production EU",
  "type": "prod",
  "projectId": 1
}
```

Validation: `name` non-empty string; `type` one of `dev`, `staging`, `prod`; `projectId` optional positive integer.

Response `201`: the environment view (§5.13).
Errors: `400` validation, `401` no token, `403` not ADMIN, `404` project id unknown.

### 5.15 `PATCH /environments/:id`

Request body: same fields, all optional.

```json
{ "type": "staging" }
```

Response `200`: the updated environment view.
Errors: `400`, `401`, `403`, `404` (environment id or project id unknown).

### 5.16 `DELETE /environments/:id`

Without `?force=true`:

- unknown id → `404`
- environment has applications → `409` `{"message":"Cet environnement contient 2 application(s). Utilisez ?force=true pour les supprimer aussi.","error":"Conflict","statusCode":409}` — nothing is deleted
- no applications → `204`, environment deleted

With `?force=true`:

- unknown id → `404`
- applications deleted first, then the environment → `204`

The FK `Application.environment` is **not** a cascade — the explicit `force` flag is the confirmation step.

### 5.18 AlertRule object (`GET /alert-rules`, `GET /alert-rules/:id`)

```json
{
  "id": 1,
  "metricType": "cpu",
  "threshold": 90,
  "severity": "critical",
  "server": { "id": 3, "name": "db-prod-01" }
}
```

- `metricType` values: `cpu`, `ram` (approved values).
- `threshold` is a percentage, 0–100. A metric whose `cpuUsage` or `ramUsage` is **above** the threshold creates an `Alert` (see §5.6).
- `severity` values: `info`, `warning`, `critical`.
- `404` when the id does not exist. `DELETE` returns `403` for `VIEWER` (only ADMIN and DEVOPS manage thresholds).

### 5.19 `POST /alert-rules`

Request body:

```json
{
  "metricType": "cpu",
  "threshold": 90,
  "severity": "critical",
  "serverId": 3
}
```

Validation: `metricType` one of `cpu`, `ram`; `threshold` number 0–100; `severity` one of `info`, `warning`, `critical`; `serverId` positive integer.

Response `201`: the alert-rule view (§5.18).
Errors: `400` validation, `401` no token, `403` not ADMIN/DEVOPS, `404` server id unknown.

### 5.20 `PATCH /alert-rules/:id`

Request body: same fields, all optional.

```json
{ "threshold": 85 }
```

Response `200`: the updated alert-rule view.
Errors: `400`, `401`, `403`, `404` (alert-rule id or server id unknown).

### 5.21 `DELETE /alert-rules/:id`

Without `?force=true`:

- unknown id → `404`
- rule has alerts → `409` naming the count, nothing deleted
- rule has no alerts → `204`, rule deleted

With `?force=true`:

- unknown id → `404`
- alerts deleted first, then the rule → `204`

The FK `Alert.rule` remains a cascade at the database level — alerts disappear with the rule, but only after the `?force=true` confirmation step. Same pattern as `DELETE /environments/:id` (§5.16) and `DELETE /servers/:id` (§5.17).

### 5.22 Project object (`GET /projects`, `GET /projects/:id`)

```json
{
  "id": 1,
  "name": "Site e-commerce",
  "description": "Boutique en ligne",
  "createdAt": "2026-12-18T10:30:00.000Z",
  "team": { "id": 1, "name": "Plateforme" }
}
```

- `team` is `null` when the project is not attached to a team.
- `404` when the id does not exist. `DELETE` returns `403` for DEVOPS and VIEWER (ADMIN only).

### 5.23 `POST /projects`

Request body:

```json
{
  "name": "Site e-commerce",
  "description": "Boutique en ligne",
  "teamId": 1
}
```

Validation: `name` and `description` non-empty strings; `teamId` optional positive integer.

Response `201`: the project view (§5.22).
Errors: `400` validation, `401` no token, `403` not ADMIN, `404` team id unknown.

### 5.24 `PATCH /projects/:id`

Request body: same fields, all optional.

```json
{ "description": "Nouvelle description" }
```

Response `200`: the updated project view.
Errors: `400`, `401`, `403`, `404` (project id or team id unknown).

### 5.25 `DELETE /projects/:id`

A project owns its environments (composition). **Servers attached to the project are not deleted** — they become unassigned (`project: null`).

Without `?force=true`:

- unknown id → `404`
- at least one application exists in the project's environments → `409`, message naming the counts: environments, applications, and how many servers will be detached — nothing is deleted
- no application in the project's environments → `204`: the project's environments are deleted, servers are detached (`project: null`), then the project is deleted

With `?force=true`:

- unknown id → `404`
- in one transaction: the applications in the project's environments are deleted, then the environments, then the project → `204`
- servers attached to the project become unassigned (`project: null`); their metrics, alert rules and alerts are untouched

The FK `Server.project` is `SET NULL` (the server survives the project); `Environment.project` remains a cascade, but the service deletes the environments explicitly inside the transaction — the confirmation step is the `?force=true` flag. Same pattern as `DELETE /environments/:id` (§5.16).

### 5.26 Team object (`GET /teams`, `GET /teams/:id`)

```json
{
  "id": 1,
  "name": "Plateforme",
  "members": [
    { "id": 1, "email": "admin@test.com", "fullName": "Admin Test", "role": "ADMIN" }
  ]
}
```

- `members` is `[]` when the team has no member.
- The member objects carry `id`, `email`, `fullName`, `role` only — **never `password`**.
- `404` when the id does not exist. `DELETE` returns `403` for DEVOPS and VIEWER (ADMIN only).

### 5.27 `POST /teams`

Request body:

```json
{
  "name": "Plateforme",
  "memberIds": [1, 2]
}
```

Validation: `name` non-empty string; `memberIds` optional array of positive integers (each a user id). `memberIds` omitted → team created with no member.

Response `201`: the team view (§5.26).
Errors: `400` validation, `401` no token, `403` not ADMIN, `404` unknown user id.

### 5.28 `PATCH /teams/:id`

Request body: same fields, all optional.

```json
{ "name": "Infra", "memberIds": [1] }
```

- When `memberIds` is present it **replaces** the member list (`[]` clears it); absent → members unchanged.

Response `200`: the updated team view.
Errors: `400`, `401`, `403`, `404` (team id or user id unknown).

### 5.29 `DELETE /teams/:id`

- unknown id → `404`
- → `204`. Membership links (`team_members_users`) are removed with the team; projects attached to the team are **not deleted** — `project.team` becomes `null` (FK `SET NULL`). Same rule as `DELETE /projects/:id` for servers (§5.25).

### 5.30 User object (`GET /users`, `GET /users/:id`)

```json
{
  "id": 1,
  "email": "admin@test.com",
  "fullName": "Admin Test",
  "role": "ADMIN"
}
```

- The user object never includes `password`.
- Role values: `ADMIN`, `DEVOPS`, `VIEWER`.
- `404` when the id does not exist. Both routes are ADMIN only (`403` for DEVOPS and VIEWER).

### 5.31 `PATCH /users/:id`

Request body:

```json
{ "role": "DEVOPS" }
```

Validation: `role` one of `ADMIN`, `DEVOPS`, `VIEWER`.

Response `200`: the updated user view (§5.30).
Errors: `400` validation, `401` no token, `403` not ADMIN, `404` unknown user id, **`409` changing your own role** — `Vous ne pouvez pas modifier votre propre rôle.`

### 5.32 `DELETE /users/:id`

- unknown id → `404`
- deleting your own account → **`409`** — `Vous ne pouvez pas supprimer votre propre compte.`
- otherwise → `204`. The user's membership rows in `teams_members_users` are removed automatically with the user (junction cascade, same as when a team is deleted); the teams themselves stay.
### 5.33 `GET /auth/me`

Any logged-in user (ADMIN, DEVOPS, VIEWER). Returns the caller's own profile, read from the database (not from the token).

Response `200`: the user object (§5.30), never `password`.
Errors: `401` no or invalid token.

### 5.34 `PATCH /auth/me`

Any logged-in user. Edits **only the caller's own** name and password.

Request body (both fields optional):

```json
{ "fullName": "New Name", "password": "NewSecret123!" }
```

Validation: `fullName` string, at least 2 characters; `password` string, at least 8 characters. Omitted field → unchanged. The password is hashed with bcrypt. `role` and `email` are not accepted here (`400`, the global `ValidationPipe` uses `forbidNonWhitelisted`); the role is changed only by an ADMIN through `PATCH /users/:id` (§5.31).

Response `200`: the updated user object (§5.30).
Errors: `400` validation, `401` no or invalid token.

After a name change the access token still carries the old `fullName` until the next sign-in. The frontend re-signs its own session cookie with the new name.

### 5.33 `GET /auth/me`

Any logged-in user (ADMIN, DEVOPS, VIEWER). Returns the caller's own profile, read from the database (not from the token).

Response `200`: the user object (§5.30), never `password`.
Errors: `401` no or invalid token.

### 5.34 `PATCH /auth/me`

Any logged-in user. Edits **only the caller's own** name and password.

Request body (both fields optional):

```json
{ "fullName": "New Name", "password": "NewSecret123!" }
```

Validation: `fullName` string, at least 2 characters; `password` string, at least 8 characters. Omitted field → unchanged. The password is hashed with bcrypt. `role` and `email` are not accepted here (`400`, the global `ValidationPipe` uses `forbidNonWhitelisted`); the role is changed only by an ADMIN through `PATCH /users/:id` (§5.31).

Response `200`: the updated user object (§5.30).
Errors: `400` validation, `401` no or invalid token.

After a name change the access token still carries the old `fullName` until the next sign-in. The frontend re-signs its own session cookie with the new name.

---

## 6. Shared values (must be identical in frontend and backend)

| Name | Values |
|---|---|
| Role | `ADMIN`, `DEVOPS`, `VIEWER` |
| Environment type | `dev`, `staging`, `prod` |
| Server status | `running`, `stopped`, `maintenance`, `error` |
| Alert severity | `info`, `warning`, `critical` |
| Alert status | `active`, `acknowledged`, `resolved` |
| Usage levels (frontend colors) | below 70% normal, from 70% warning, from 90% critical |

Source in the frontend: `frontend/lib/types.js`.

---

## 7. Open points to agree on

1. **`server.environment`**: in the class diagram, `Environment` is linked to `Project` and `Application`, not to `Server`. The backend must derive it (for example from the server's applications or project). To decide.
2. **First user role**: the project rules say the first registered user is `ADMIN` and the next ones `VIEWER`. The frontend mock makes everyone `VIEWER`.
3. **`metricType` values** of `AlertRule` are not defined yet (needed for the thresholds page).
4. **Language of error messages**: the mock returns French messages, class-validator returns English. The frontend displays them as received.
5. **TypeScript**: the frontend is JavaScript, the subject requires TypeScript. To discuss with the frontend author.

## Approved values (the cahier de charge has priority over the frontend)

These values are decided. Backend and frontend must keep them identical.

| Field | Allowed values | Source |
|---|---|---|
| `Application.status` | `running`, `stopped`, `maintenance`, `error` | The cahier gives no values. These are the same four as for servers, and `BadgeStatut` already handles them. |
| `AlertRule.metricType` | `cpu`, `ram` | Cahier: "mesures CPU/RAM", threshold example "CPU > 90 %". `isUp` is not a number, so it has no threshold. |
| `Environment.type` | `dev`, `staging`, `prod` | Cahier. |

### `environment` is not a field of `Server`

In the cahier de charge, the environment belongs to the **application**, not to the server. So:

- The API does **not** return `environment` on a server.
- Each application carries its own `environment` (`dev`, `staging` or `prod`).
- A server response includes its `applications`, so the frontend can read their environments.
- A server may have no application yet. In that case it has no environment.
- A server may host applications from different environments. This is allowed, and the frontend must handle it.

Example (server response):

```json
{
  "id": 1,
  "name": "web-01",
  "status": "running",
  "applications": [
    { "id": 1, "name": "shop", "status": "running", "environment": "prod" },
    { "id": 2, "name": "shop-test", "status": "stopped", "environment": "staging" }
  ]
}
```

## Frontend changes needed

Her mock data gives every server one `environment`. The backend does not, so these places must change:

1. **Dashboard server filter** (uses `s.environment`): keep a server if at least one of its applications has the selected environment.
2. **Dashboard alert filter** (uses `a.server.environment`): same rule, applied to the applications of the alert's server.
3. **Any badge or label that shows a server's environment:** show the environments of its applications instead, or remove it from the server.
4. **A server with no application:** show it only when no environment filter is selected.
5. **Mock data:** remove `environment` from servers and put it on each application.

`Application.status` and `AlertRule.metricType` need no frontend change.
## Dashboard

`GET /dashboard?range=1h|6h|24h&environment=dev|staging|prod` (all roles, 200): returns the counters, capacity, providers, top 5 servers, 6 latest alerts and the CPU/RAM series in one response. `environment` is optional.
