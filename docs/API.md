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
