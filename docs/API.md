# API reference — Milestone 2

Base URL: `http://localhost:4000/api/v1`. JSON errors use `{ error: { code, message } }`.

## Authentication
- `POST /auth/register` — create an account; requires email, displayName and a password of 12–128 characters.
- `POST /auth/login` — authenticate; returns a short-lived bearer access token and sets an HttpOnly refresh cookie.
- `POST /auth/refresh` — atomically rotates the refresh token cookie and returns a new access token.
- `POST /auth/logout` — revokes the refresh session and, if supplied, the bearer session.
- `GET /auth/me` — current account; requires `Authorization: Bearer <access-token>`.

Access tokens expire after the configured 15-minute default. Refresh cookies are HttpOnly, SameSite=Strict and scoped to `/api/v1/auth`; enable `COOKIE_SECURE=true` behind HTTPS.

## Organizations
All routes require bearer authentication.
- `POST /organizations` — create organization { name, slug }; creator becomes owner.
- `GET /organizations` — list organizations where the account has active membership.
- `GET /organizations/:organizationId` — tenant-scoped organization details.
- `GET /organizations/:organizationId/members` — list active members.
- `POST /organizations/:organizationId/members` — owner/admin add an existing account by email with role admin/tax_manager/analyst/viewer.
- `PATCH /organizations/:organizationId/members/:accountId` — owner/admin update role/status; owner cannot be changed through this route.
- `DELETE /organizations/:organizationId/members/:accountId` — owner/admin remove a member; owner and self-removal are protected.
- `GET /organizations/:organizationId/audit` — owner/admin/tax_manager read organization audit events.

Tenant selection is not authorization: every tenant route resolves the authenticated account's active membership server-side. The optional `x-organization-id` header is only a selector. Roles: owner, admin, tax_manager, analyst, viewer. This milestone has no tax-domain routes.

## Platform
- `GET /health/live`, `GET /health/ready`, `GET /platform` — liveness, MongoDB readiness and implemented capability list.


## Tax entity registry — Milestone 3
All endpoints require `Authorization: Bearer <access-token>` and an active organization membership resolved server-side.
- `GET /organizations/:organizationId/tax-entities?page=1&limit=25&q=&status=&jurisdiction=` — member-readable, tenant-scoped and paginated.
- `POST /organizations/:organizationId/tax-entities` — owner/admin/tax_manager; accepts `legalName`, `entityType`, `jurisdiction`, ISO-3166-1 alpha-2 `countryCode`, `fiscalYearStartMonth` (1–12), optional `registrationNumberLast4`, optional opaque `registrationVaultRef`, and non-sensitive `notes`.
- `GET /organizations/:organizationId/tax-entities/:entityId` — member-readable details.
- `PATCH /organizations/:organizationId/tax-entities/:entityId` — owner/admin/tax_manager; partial profile update or lifecycle status (`draft`, `active`, `archived`).

The response never returns the external vault reference. Never submit complete PAN/GSTIN/SSN or other tax IDs; use a separately secured vault integration and pass only its opaque reference. The registry does not validate registrations or determine tax obligations.


## Filing obligations calendar — Milestone 4
All routes require bearer authentication and active organization membership.
- `GET /organizations/:organizationId/filing-obligations?page=1&limit=25&status=&taxEntityId=&from=&to=` — active members; paginated due-date ordered records and derived overdue flag.
- `POST /organizations/:organizationId/filing-obligations` — owner/admin/tax_manager; requires `taxEntityId`, `title`, `obligationType`, `jurisdiction`, ISO `periodStart`, `periodEnd`, `dueDate`; optional `assignedTo` (active organization member) and non-sensitive `referenceNote`.
- `PATCH /organizations/:organizationId/filing-obligations/:obligationId` — owner/admin/tax_manager; partial update of metadata, dates, assignee or status (`planned`, `in_progress`, `ready`, `submitted`, `waived`).

Status transitions are validated server-side: `planned → in_progress → ready → submitted`, with `ready → in_progress` allowed for rework; `planned`, `in_progress` and `ready` may also transition to `waived`. `submitted` and `waived` are terminal states. Repeating the current status is allowed for metadata-only updates.

Due dates and periods are entered by the organization and must be independently verified against current official requirements. `submitted` is an internal workflow state only; this API does not transmit a tax return.
