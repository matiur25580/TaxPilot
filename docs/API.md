# API reference — TaxPilot Milestones 1–4

Base URL: `http://localhost:4000/api/v1`. Requests/responses use JSON unless noted. Errors use `{ error: { code, message } }`; Zod validation failures may include `issues`. Protected routes require `Authorization: Bearer <access-token>`.

## Health and platform

| Method | Path | Access | Contract |
|---|---|---|---|
| GET | `/health/live` | Public | Process liveness; independent of MongoDB |
| GET | `/health/ready` | Public | MongoDB readiness; 503 while disconnected |
| GET | `/platform` | Public | API version and currently implemented capability identifiers |

## Authentication and sessions

| Method | Path | Access | Contract |
|---|---|---|---|
| POST | `/auth/register` | Public | Body: `email,displayName,password`; creates account and refresh session; returns account and short-lived access token |
| POST | `/auth/login` | Public | Body: `email,password`; returns account and access token |
| POST | `/auth/refresh` | Refresh cookie | Atomically consumes the refresh session and issues a replacement refresh cookie and access token |
| POST | `/auth/logout` | Public/idempotent | Revokes presented refresh session and/or bearer session when valid; clears refresh cookie; returns 204 |
| GET | `/auth/me` | Authenticated | Returns current account profile |

Passwords are 12–128 characters. Emails are normalized to lowercase. Access tokens use the configured HMAC secret and have a 15-minute default lifetime. The refresh cookie is HttpOnly, SameSite=Strict and scoped to `/api/v1/auth`; set `COOKIE_SECURE=true` behind HTTPS.

## Organizations, membership and audit

All organization routes require bearer authentication. Tenant route access also requires an active organization and active membership resolved server-side.

| Method | Path | Access | Contract |
|---|---|---|---|
| POST | `/organizations` | Authenticated | Body: `name,slug`; creates organization and owner membership |
| GET | `/organizations` | Authenticated | Lists active organizations for the current account |
| GET | `/organizations/:organizationId` | Active member | Returns tenant-scoped organization details |
| GET | `/organizations/:organizationId/members` | Active member | Lists active members and basic account profile |
| POST | `/organizations/:organizationId/members` | Owner/admin | Body: `email,role`; roles: admin, tax_manager, analyst, viewer; account must already exist |
| PATCH | `/organizations/:organizationId/members/:accountId` | Owner/admin | Body: `role,status?`; owner protection and admin role-escalation restrictions apply |
| DELETE | `/organizations/:organizationId/members/:accountId` | Owner/admin | Removes member; owner and self-removal are prohibited |
| GET | `/organizations/:organizationId/audit?limit=25` | Owner/admin/tax_manager | Latest tenant audit events; limit bounded to 1–100 |

The optional `x-organization-id` header and route organization ID are selectors, never proof of authorization. The server verifies active membership for the authenticated account. Roles are owner, admin, tax_manager, analyst and viewer.

## Tax entity registry — Milestone 3

| Method | Path | Access | Contract |
|---|---|---|---|
| GET | `/organizations/:organizationId/tax-entities?page=1&limit=25&q=&status=&jurisdiction=` | Active member | Tenant-scoped, paginated registry; page capped at 10,000 and limit at 100 |
| POST | `/organizations/:organizationId/tax-entities` | Owner/admin/tax_manager | Creates entity; required: `legalName,entityType,jurisdiction,countryCode,fiscalYearStartMonth`; optional: `registrationNumberLast4,registrationVaultRef,notes` |
| GET | `/organizations/:organizationId/tax-entities/:entityId` | Active member | Reads entity within selected organization |
| PATCH | `/organizations/:organizationId/tax-entities/:entityId` | Owner/admin/tax_manager | Partial profile update; status: draft/active/archived. Archival returns 409 `ENTITY_HAS_OPEN_OBLIGATIONS` while planned, in-progress or ready obligations exist. Updates and audit events commit in one MongoDB transaction. |

Entity types: individual, sole_proprietorship, partnership, llp, private_limited, public_limited, nonprofit, trust, other. Country code is ISO alpha-2; fiscal-year start month is 1–12. Complete tax identifiers are not accepted. The response exposes only an optional last-four fragment and whether an opaque secure-vault reference exists; it never returns the reference itself.

## Filing obligations calendar — Milestone 4

| Method | Path | Access | Contract |
|---|---|---|---|
| GET | `/organizations/:organizationId/filing-obligations?page=1&limit=25&status=&taxEntityId=&from=&to=` | Active member | Due-date ordered, tenant-scoped pagination; overdue is derived from due date and status |
| POST | `/organizations/:organizationId/filing-obligations` | Owner/admin/tax_manager | Requires `taxEntityId,title,obligationType,jurisdiction,periodStart,periodEnd,dueDate`; optional `assignedTo,referenceNote` |
| PATCH | `/organizations/:organizationId/filing-obligations/:obligationId` | Owner/admin/tax_manager | Partial metadata/date/assignee/status update |

Obligation types: income_tax, gst_vat, withholding, payroll, corporate_tax, annual_return, other. New obligations and audit events commit in one MongoDB transaction; archived entities reject new obligations with 409 `TAX_ENTITY_ARCHIVED`. Filing creation and entity archival share a revision guard to serialize concurrent requests. Dates must be ISO datetimes with timezone offsets; period start cannot exceed period end; due date must be within 2000–2100. Assignees must be active members of the same organization. Status values: planned, in_progress, ready, submitted, waived.

Allowed transitions: planned → in_progress or waived; in_progress → ready or waived; ready → in_progress, submitted or waived. submitted and waived are terminal. An entity cannot be archived until all its obligations are submitted or waived. Repeating the current status is allowed for metadata-only updates. Invalid transitions return 422 with `INVALID_STATUS_TRANSITION`. Updates use an atomic compare-and-set filter containing the obligation ID, tenant ID and status observed during validation; if another request changes the record first, the stale update returns 409 with `OBLIGATION_CHANGED_CONCURRENTLY` and must be retried after reloading.

## Operational and product boundaries

The current implementation provides identity, organization tenancy, membership RBAC, tax entity registry and a manually maintained filing-obligation calendar. It does **not** calculate taxes, validate invoices, determine statutory deadlines, prepare returns, submit filings, integrate with government portals, process payments or reconcile bank transactions. `submitted` is an internal workflow status only. Verify due dates against authoritative jurisdiction-specific sources. Use synthetic data only; do not enter real taxpayer or banking records.
