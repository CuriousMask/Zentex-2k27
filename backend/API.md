# ZENTEX 2K27 — Registration API (Phase 3)

Base URL (local dev): `http://localhost:4000/api`

All responses are JSON. Errors never include SQL text, credentials, hosts or
stack traces (stack traces are only appended when `NODE_ENV !== 'production'`).

## Endpoints

### GET /api/health
```json
{ "status": "ok", "service": "zentex-2k27-backend", "timestamp": "2026-12-27T10:00:00.000Z" }
```

### GET /api/health/db
Returns connectivity diagnostics only (no connection details).
- `200` → `{ "configured": true, "status": "ok", "latencyMs": 123.4, "serverTime": "...", "pool": { "totalCount": 1, "idleCount": 1, "waitingCount": 0 } }`
- `503` → `{ "status": "error", "statusCode": 503, "message": "Database unavailable: ..." }`

### GET /api/zentex-2k27/events
Authoritative event catalog read from the `events` table (8 records).
```json
{
  "status": "ok",
  "count": 8,
  "events": [
    {
      "id": 1, "code": "IDEA2WEB", "slug": "idea2web", "name": "IDEA2WEB",
      "category": "technical", "feeAmount": 50, "feeUnit": "Team", "feeLabel": "₹50 / Team",
      "participationType": "team", "participationLabel": "2 Members",
      "minMembers": 2, "maxMembers": 2, "hasTeamName": true,
      "duration": "30 Min (15m + 15m)", "venue": "LAB 1",
      "eligibleDepartments": ["..."], "eligibleYears": ["..."],
      "eligibleYearsByDepartment": {}
    }
  ]
}
```

### POST /api/zentex-2k27/register
Submits a student registration. Contract-compatible with the existing frontend
wizard payload (`src/services/registrationApi.js` preview shape):

- `student`: `{ name, regno, department, year, phone, email }`
- `events`: array of `{ id, team }` where `id` is the event code
  (`IDEA2WEB`, `CODECRAFT`, `DIGITAL ESCAPE ROOM`, `NEWSNOVA`, `PIXEL BLOOM`,
  `AD FUSION`, `MEMORY BLITZ`, `CAMPUS CLASH`).
- `team`:
  - Individual events: `null`.
  - Team events (`team`): `{ teamName, members: [{ name, regno, department, year, phone }] }`
    — members exclude the leader; total size (leader + members) must be within
    the event's member range.
  - Squad events (`squad`, Campus Clash): `{ teamName, players: [{ name, inGameName, uid }] × 4 }`.

Validation enforced server-side: student field formats, department/year
reference values, event existence, per-event eligibility (departments and, where
applicable, per-department year restrictions such as B.Com/Life Science third
year only and Campus Clash years I–II only), team sizes, member completeness and
eligibility, duplicate register numbers inside a team, exactly four Campus
Clash players with name + in-game name + UID, and duplicate UIDs inside a team.

Fees are recomputed from the database catalog; any client-supplied totals are
ignored. Verification status is always created as `pending` and can only be
changed by future admin workflows.

Success (`201`):
```json
{ "registrationId": "3f9d6b7e-....", "status": "pending" }
```

Validation failure (`400`):
```json
{
  "status": "error",
  "statusCode": 400,
  "message": "Registration validation failed. Correct the highlighted fields and resubmit.",
  "errors": [
    { "field": "student.phone", "message": "Enter a valid 10-digit mobile number." },
    { "field": "events.CAMPUS CLASH.team.players[2].uid", "message": "Enter a valid UID (4-32 alphanumeric characters) for Player 3." }
  ]
}
```

Duplicate active registration (`409`):
```json
{ "status": "error", "statusCode": 409, "message": "Duplicate active registration: this student already has a pending or verified registration for one of the selected events." }
```
A new attempt becomes possible once a previous registration is `rejected`
(history is retained). Campus Clash variants: a reused teammate register number
or a player UID already in another active team also return `409`.

Backend/database failure (`503`):
```json
{ "status": "error", "statusCode": 503, "message": "Registration service is temporarily unavailable. Please try again shortly." }
```

Rate limiting: fixed-window limiter per client IP. Defaults: 20 submissions per
15 minutes (configurable via `REGISTRATION_RATE_LIMIT_MAX` and
`REGISTRATION_RATE_LIMIT_WINDOW_MINUTES`). Exceeding returns `429`.

### GET /api/zentex-2k27/registrations/:id
Status lookup without personal data.
```json
{
  "registrationId": "3f9d6b7e-....",
  "status": "pending",
  "events": [{ "name": "CAMPUS CLASH", "feeLabel": "₹100 / Squad" }],
  "totalFee": 100,
  "createdAt": "2026-12-27T10:00:00.000Z"
}
```
Unknown ids return `404`.

## Fees
All fees remain payable offline to the symposium coordinator. No payment
gateway exists in this API.

## Manual checks
```powershell
npm run db:verify      # asserts Neon development branch identity before writes
npm run db:check       # schema/constraint/event-count report
npm test               # node --test tests/ (unit + integration)
```

## Admin Authentication (Phase 4B)

Base path: `/api/zentex-2k27/admin`. There is **no public admin signup**; the
first administrator is created only through the guarded CLI
`npm run admin:create-super-admin` (refuses to run if any admin exists;
passwords are Argon2id-hashed and never logged).

### POST /admin/auth/login
Body: `{ "identifier": "<username or email>", "password": "..." }`
Rate limited per IP + identifier. Generic `401 "Invalid username or password."`
for unknown users, wrong passwords and inactive accounts; `423` while an
account is locked after repeated failures.
Success `200`:
```json
{
  "accessToken": "<JWT>",
  "tokenType": "Bearer",
  "expiresInMinutes": 15,
  "admin": { "id": "1", "username": "...", "email": "...", "role": "super_admin" }
}
```
The response also sets `zentex_admin_refresh`, a **Secure, HttpOnly** cookie
(scoped to `/api/zentex-2k27/admin/auth`) containing the one-time refresh
token. Only its SHA-256 hash is stored server-side.

### POST /admin/auth/refresh
Uses the refresh cookie (or `{ "refreshToken": "..." }` body). Rotates the
session: the presented refresh token is revoked and a new cookie + access
token are issued. `401 "Admin session expired."` for unknown, reused, revoked
or expired tokens.

### POST /admin/auth/logout (requires Authorization: Bearer)
Revokes the caller's current refresh session and clears the cookie.
```json
{ "status": "ok", "loggedOut": true }
```

### GET /admin/auth/me (requires Authorization: Bearer)
```json
{ "adminId": "1", "username": "...", "email": "...", "role": "super_admin", "isActive": true, "lastLoginAt": "..." }
```

### Protected-route behavior
- Access tokens are short-lived HS256 JWTs (`ADMIN_ACCESS_TOKEN_MINUTES`,
  default 15) carrying `{ sub, sid, username, role }`.
- Every protected request re-validates the referenced `admin_sessions` row, so
  logout/revocation blocks further access immediately (401), and role checks
  return `403` via the `authorize('super_admin' | 'admin' | 'viewer')` gate.
- Audit records (`admin_audit_logs`) are written for: successful login,
  failed login, lockout, session refresh, session revocation on expired-token
  presentation, logout and administrator creation. Details never contain
  passwords, tokens or hashes.
- CORS sends `Access-Control-Allow-Credentials` only for the explicit
  `CORS_ORIGIN` allowlist (never alongside a wildcard origin). For a
  cross-origin deployment set `ADMIN_REFRESH_COOKIE_SAME_SITE=none` and
  `ADMIN_REFRESH_COOKIE_SECURE=true`; same-site hosting keeps the safe
  `lax` default.

## Admin Registration Management (Phase 4C)

All routes below require `Authorization: Bearer <accessToken>` from Phase 4B.
Roles: `super_admin`/`admin` may verify or reject; `viewer` is read-only.
Statuses remain `pending`, `verified`, `rejected`.

### GET /api/zentex-2k27/admin/registrations
Query parameters (all optional):
- `status=pending|verified|rejected`
- `event=<event slug>` (e.g. `campus-clash`) — registrations containing that event
- `department=<exact department name>`
- `year=First Year|Second Year|Third Year`
- `q=<search>` — matches student name or register number (ILIKE)
- `page=1..` and `pageSize=1..100` (defaults 1 / 20)
Invalid enums, paging values or oversized queries return `400`.
```json
{
  "status": "ok",
  "page": 1,
  "pageSize": 20,
  "totalCount": 42,
  "registrations": [
    {
      "registrationId": "uuid",
      "status": "pending",
      "totalFee": 130,
      "createdAt": "2026-12-27T10:00:00.000Z",
      "student": { "name": "...", "registerNumber": "24CS1042", "department": "...", "academicYear": "Second Year" },
      "events": ["DIGITAL ESCAPE ROOM", "CAMPUS CLASH"],
      "participantCount": 6
    }
  ]
}
```

### GET /api/zentex-2k27/admin/registrations/:id
Returns the complete registration: student contact details, chosen events with
fee/participation snapshots, stored team names, per-event team rosters (leader,
members, Campus Clash players with in-game name and UID), verification state
and timestamps. Unknown ids return `404`; malformed ids return `400`. Password
hashes, refresh tokens and session data are never included.

### PATCH /api/zentex-2k27/admin/registrations/:id/status
Body: `{ "action": "verify" | "reject", "note": "optional 1-500 characters" }`
Allowed only while the registration is `pending`; everything below happens in
one transaction: `registrations.status/verification_note/verified_by/verified_at`,
mirrored `registration_events.registration_status` and
`registration_members.registration_status`, plus an `admin_audit_logs` record
(`registration.verified` / `registration.rejected` with previous/new status and
note — never credentials or tokens).
Responses: `200 {status:"ok", registrationId, status, verifiedAt}`;
`400` invalid action/id/note; `403` viewer role; `404` unknown id;
`409` non-pending or concurrent transition attempt; `503` sanitized DB failure.

## Automatic Registration Recording & Excel Reconciliation (Phase 6)

PostgreSQL is the single source of truth. A physical `.xlsx` file is NOT kept
continuously updated on disk: concurrent registrations would race on a shared
workbook (zip streams cannot be safely appended in parallel) and any write
failure could drop rows. Instead:

1. **Every successful registration is committed atomically to PostgreSQL**
   (`students`, `registrations`, `registration_events` including team names,
   and `registration_members` including Campus Clash player IGN/UID).
   This is the durable record; nothing is lost if Excel generation later fails.
2. **`export_ledger`** records, per registration, which rows have been included
   in a generated workbook. Uniqueness is enforced by its primary key
   `(registration_id, entity_type, entity_id)` with `ON CONFLICT DO NOTHING`,
   so duplicate Excel rows cannot be counted twice.
3. **Workbook generation** always rebuilds the `.xlsx` from scratch out of the
   database (never appending to an existing file), so concurrent registrations
   cannot interleave into a corrupted workbook.
4. **Failure/retry**: the ledger is only marked AFTER the workbook bytes are
   fully generated. A failed generation leaves the registration rows pending
   in the ledger; re-running the download marks them again. `POST /admin/export/reconcile`
   (body `{ "force": true }` optional) re-marks any registrations not yet
   reflected in an export; `GET /admin/export/pending-count` reports how many
   remain. Each reconcile action is written to `admin_audit_logs`.

Limitation (documented, not hidden): the workbook is generated on demand by an
authorised admin rather than persisted in real time; real-time physical Excel
updating is intentionally not implemented because it is unsafe under
concurrency in this architecture.
