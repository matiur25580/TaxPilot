# TaxPilot architecture — Milestones 1 and 2

## Runtime boundaries
- Web: React 19, TypeScript and Vite; access token remains in memory, refresh credential is an HttpOnly cookie.
- API: Node.js 22, Express 5 and TypeScript.
- Persistence: MongoDB/Mongoose models for accounts, organizations, memberships, sessions and audit events.
- Identity: scrypt password hashing, signed short-lived access tokens, hashed opaque refresh tokens and session revocation.
- Authorization: server-resolved organization membership and role checks for tenant routes.
- Operations: Zod environment validation, redacted Pino logs, liveness/readiness endpoints, Docker and GitHub Actions CI.

## Tenant authorization flow
1. Validate bearer signature and expiry.
2. Confirm the referenced session is active and unexpired in MongoDB.
3. Resolve organization selector from route/header.
4. Load active organization and active membership for the authenticated account.
5. Apply route-level role policy.

A client-supplied organization ID never establishes access.

## Roadmap, not implemented
Jurisdiction/legal-entity registry; versioned tax rules and explainable calculation provenance; filing obligations/deadline calendar; invoice/document checks; reconciliation work queues; secure evidence references. No tax calculations, filings, regulatory determinations or external government integrations are provided by these milestones.


## Milestone 3 — tax entity registry
- `TaxEntity` records are partitioned by organization ID and indexed for tenant/status/name and tenant/jurisdiction/name access patterns.
- Route authorization first verifies the bearer token/session, then resolves active organization membership server-side, then applies role policy.
- Write operations attach the authenticated account as actor and append an organization-scoped audit event.
- Registration identifier handling is an integration boundary: only a last-four display fragment and opaque external vault reference may be accepted; the vault reference is excluded from API responses. No full taxpayer identifier is persisted in this service.


## Milestone 4 — filing obligations calendar
- `FilingObligation` is organization-scoped and references a tax entity that must belong to the same organization at creation.
- Assignees, when supplied, must be active members of the same organization.
- Due-date listing uses tenant/dueDate/status indexes; overdue is derived at read time and is not an assertion of a statutory deadline.
- Workflow status is an internal planning state. The platform does not prepare or submit returns.
