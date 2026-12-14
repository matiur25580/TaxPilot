# TaxPilot

Enterprise tax operations workspace for finance and compliance teams.

## Current release

- **Milestone 1 — Platform foundation:** React/TypeScript/Vite, Express/TypeScript API, MongoDB/Mongoose, validated configuration, security middleware, health checks, Docker and CI.
- **Milestone 2 — Identity and organization tenancy:** account registration/login, scrypt password hashing, short-lived signed access tokens, hashed rotating refresh tokens, session revocation, organization provisioning, membership RBAC and tenant-scoped audit events.
- **Milestone 3 — Tax entity registry:** tenant-scoped legal entity profiles, jurisdiction and fiscal-year metadata, secure registration-reference boundary, search/filter/pagination and audit events.
- **Milestone 4 — Filing obligations calendar:** manually maintained obligations, same-tenant entity/assignee validation, bounded listing, overdue derivation, audit events and validated lifecycle transitions. Tax entity archival is guarded against open filing obligations, and archival races with new filing creation are serialized transactionally.

## Documentation

- [API reference](docs/API.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Security baseline and limitations](docs/SECURITY.md)
- [Security test matrix and assurance gaps](docs/security-test-matrix.md)

## Local development

1. Install Node.js 22 and Docker.
2. Copy `.env.example` to `.env` and set a unique `ACCESS_TOKEN_SECRET` with at least 32 characters.
3. Start MongoDB with `docker compose up -d mongodb`.
4. Run `npm install`, then `npm run dev` for the API and `npm run dev:web` for the frontend.
5. API: http://localhost:4000; web app: http://localhost:5173. Set `VITE_API_URL` if the API is hosted elsewhere.

## Security and product boundaries

This is an evolving portfolio project, not a certified tax or compliance product. It does not calculate taxes, validate invoices, determine statutory deadlines, prepare or submit returns, process payments, reconcile bank transactions or integrate with government portals. No MFA/SSO, password recovery, rate limiting, independent security review or tamper-proof audit storage is included. Refresh-token reuse is rejected, but family-wide replay detection is not implemented. Use synthetic data only; never enter real taxpayer, banking or filing records.

## Illustrative dashboard gallery

The 12 dashboard concepts below are arranged in a single vertical column. All records, counts and chart values are fictional sample data. These are illustrative mockups, not captured product screenshots, live metrics or proof that every pictured workflow is implemented.

![TaxPilot — 12 illustrative dashboard concepts](docs/assets/dashboard-gallery.svg)

1. **Tax operations command center** — workflow context and operational priorities.
2. **Entity and jurisdiction registry** — legal entity and jurisdiction overview.
3. **Tax calendar and obligations** — manual filing schedule concept.
4. **Document and evidence index** — evidence indexing concept.
5. **Return preparation workspace** — conceptual preparation workspace, not an implemented feature.
6. **Review and approval queue** — review workflow concept.
7. **Filing status tracker** — status visibility concept.
8. **Payment and reconciliation overview** — financial workflow concept, not an implemented integration.
9. **Tax position and exposure register** — tax exposure concept, not a calculation engine.
10. **Regulatory change watchlist** — regulatory monitoring concept, not an active feed.
11. **Advisor collaboration workspace** — collaboration concept.
12. **Compliance audit archive** — audit history concept.
