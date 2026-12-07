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


---

## Enterprise project guide

### Product positioning
Tax and finance teams coordinate entities, jurisdictions, filing obligations, evidence, return preparation, reviews, payments and compliance records.

### Capability map
- Tax operations command center
- Entity and jurisdiction registry
- Tax calendar and obligations
- Document and evidence index
- Return preparation workspace
- Review and approval queue
- Filing status tracker
- Payment and reconciliation overview
- Tax position and exposure register
- Regulatory change watchlist
- Advisor collaboration workspace
- Compliance audit archive

### Architecture and engineering approach
Build on the repository's existing React, TypeScript, Express and MongoDB/Mongoose foundation. Keep domain rules and authorization in the API, validate untrusted input at boundaries, and preserve tenant scope and auditable workflow decisions where implemented.

### Security and operational guidance
- Keep production secrets outside source control; use managed secret injection and HTTPS.
- Apply least privilege, bounded pagination, validated lifecycle transitions and server-side authorization.
- Treat the frontend as a user-experience layer, not a security boundary.
- The feature and integration boundaries documented in the milestone notes remain authoritative.

### Quality gates
Run the repository's documented typecheck, test, lint/format and build commands before release. Verify CI against the exact commit being reviewed.

### Industry-aligned roadmap candidates
Potential future investments include SSO/MFA, lifecycle-based provisioning, event-driven integrations with retry/idempotency contracts, richer observability and service objectives, accessibility verification, retention controls, recovery exercises and threat-model review. These are candidates, not claims of delivered functionality.

## Illustrative dashboard gallery
The 12 dashboard concepts below are arranged in a **single vertical column**. All records, counts and chart values are fictional sample data. These are illustrative mockups, not captured product screenshots, live metrics or proof that every pictured workflow is implemented.

![TaxPilot — 12 illustrative dashboard concepts](docs/assets/dashboard-gallery.svg)

1. **Tax operations command center** — A concept view showing the workflow context, operational signals and review priorities for tax operations command center.
2. **Entity and jurisdiction registry** — A concept view showing the workflow context, operational signals and review priorities for entity and jurisdiction registry.
3. **Tax calendar and obligations** — A concept view showing the workflow context, operational signals and review priorities for tax calendar and obligations.
4. **Document and evidence index** — A concept view showing the workflow context, operational signals and review priorities for document and evidence index.
5. **Return preparation workspace** — A concept view showing the workflow context, operational signals and review priorities for return preparation workspace.
6. **Review and approval queue** — A concept view showing the workflow context, operational signals and review priorities for review and approval queue.
7. **Filing status tracker** — A concept view showing the workflow context, operational signals and review priorities for filing status tracker.
8. **Payment and reconciliation overview** — A concept view showing the workflow context, operational signals and review priorities for payment and reconciliation overview.
9. **Tax position and exposure register** — A concept view showing the workflow context, operational signals and review priorities for tax position and exposure register.
10. **Regulatory change watchlist** — A concept view showing the workflow context, operational signals and review priorities for regulatory change watchlist.
11. **Advisor collaboration workspace** — A concept view showing the workflow context, operational signals and review priorities for advisor collaboration workspace.
12. **Compliance audit archive** — A concept view showing the workflow context, operational signals and review priorities for compliance audit archive.
