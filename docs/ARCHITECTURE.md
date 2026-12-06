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
