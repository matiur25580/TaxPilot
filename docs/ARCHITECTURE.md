# TaxPilot architecture — Milestone 1

## Runtime boundaries
- Web: React 19, TypeScript and Vite.
- API: Node.js 22, Express 5 and TypeScript.
- Persistence: MongoDB through Mongoose; no tax-domain collections are created in this foundation milestone.
- Configuration: Zod-validated environment values.
- Operations: structured Pino logging with sensitive-field redaction, readiness/liveness endpoints, Docker and GitHub Actions CI.

## Planned domain areas
Jurisdiction and legal-entity registry; configurable tax rules and calculation provenance; filing obligations and deadline calendar; invoice/document checks; reconciliation work queues; evidence references and audit history. These are roadmap areas only, not implemented functionality in this release.

## Tax correctness boundary
No tax rates, tax calculations, filing submissions, government portals, jurisdiction integrations or regulatory determinations are provided by the foundation. Future calculations must be versioned, jurisdiction/date-aware, explainable and independently validated before use in real filings.
