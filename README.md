# TaxPilot

Enterprise tax operations workspace for finance and compliance teams.

## Current release

- **Milestone 1 — Platform foundation:** React/TypeScript/Vite, Express/TypeScript API, MongoDB/Mongoose, validated configuration, security middleware, health checks, Docker and CI.
- **Milestone 2 — Identity and organization tenancy:** account registration/login, scrypt password hashing, short-lived signed access tokens, hashed rotating refresh tokens, session revocation, organization provisioning, membership RBAC and tenant-scoped audit events.

See [API](docs/API.md), [architecture](docs/ARCHITECTURE.md) and [security notes](docs/SECURITY.md).

## Local development

1. Install Node.js 22 and Docker.
2. Copy `.env.example` to `.env` and set a unique `ACCESS_TOKEN_SECRET` with at least 32 characters.
3. Start MongoDB with `docker compose up -d mongodb`.
4. Run `npm install` then `npm run dev` for the API and `npm run dev:web` for the frontend.
5. The API listens on port 4000 and the web app on port 5173. Set `VITE_API_URL` if the API is hosted elsewhere.

## Security and scope

This is an evolving portfolio project, not a certified tax or compliance product. No tax calculations, jurisdiction rules, invoice validation, filing submission, government integrations, MFA/SSO, password recovery, rate limiting, independent security review or tamper-proof audit storage are included. Refresh-token reuse is rejected, but family-wide replay detection is not implemented. Use synthetic data only; never enter real taxpayer, banking or filing records.


## Milestone 3 — Tax entity registry
- Organization-scoped legal entity profiles with entity type, jurisdiction, country, fiscal-year start month and lifecycle status.
- RBAC: owner/admin/tax_manager can create and update; active organization members can read.
- Tenant filters are resolved from authenticated membership, never trusted from the client.
- Append-oriented audit events record entity creation and updates.
- Sensitive registration identifiers are not stored. The model accepts only an optional last-four display fragment and an opaque external secure-vault reference; the API never returns the vault reference itself.
- Search, status/jurisdiction filtering, pagination and indexed tenant queries.


## Milestone 4 — Filing obligations calendar
- Team-managed filing obligation records linked to an organization tax entity.
- Tracks obligation type, jurisdiction, reporting period, team-entered due date, assigned active organization member and workflow status.
- Tenant-scoped listing, filtering and pagination; overdue state is derived from due date and status.
- Owner/admin/tax_manager can create and update; active members can read.
- Audit events record creation and status/profile updates.
- This is a planning calendar only: no statutory deadline engine, tax calculation, return preparation, filing or government submission is implemented.
