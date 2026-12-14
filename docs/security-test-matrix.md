# Security test matrix — TaxPilot

Automated regression coverage describes current test assertions, not an independent security certification or penetration test.

| Priority | Threat / control | Current automated coverage | Remaining assurance |
|---|---|---|---|
| P0 | Unauthenticated access to protected APIs | HTTP tests cover auth profile, organization collection and tenant organization/member/audit, entity and filing-obligation routes | Expand two-tenant persisted integration tests for every read/write path |
| P0 | Malformed bearer tokens | Regression test asserts malformed bearer token is rejected with 401 | Add expired, revoked-session and inactive-account database-backed tests |
| P0 | Cross-tenant access and forged organization selector | Middleware resolves active membership server-side; organization header is selector only | Add persisted cross-tenant read/write tests, including forged `x-organization-id` |
| P0 | Role escalation and least privilege | Role middleware and owner/admin restrictions implemented | Add full positive/negative role matrix with database fixtures |
| P0 | Filing workflow integrity and concurrent updates | Domain tests cover allowed transitions and the atomic update filter; PATCH writes compare the previously read status and tenant in one MongoDB update | Add database-backed concurrent-request test proving one stale transition receives 409; confirm deployment uses a replica set if multi-document transactional audit is later introduced |
| P1 | Sensitive tax identifier exposure | Request schema restricts identifiers to last-four and opaque vault reference; view omits vault reference | Add response schema integration test and external vault threat review |
| P1 | Entity and assignee tenant binding | Service validates entity and assignee against active tenant | Add persisted cross-tenant reference/assignee tests |
| P1 | Refresh token rotation/revocation | Token primitive tests cover hashing, tampering and expiry | Add concurrent rotation, replay and logout integration tests |
| P1 | Input and resource bounds | Zod schemas, 32 KB JSON limit, bounded pagination and field lengths | Add fuzz/boundary tests and rate limiting |
| P1 | Audit integrity/privacy | Tenant-scoped append-oriented audit events with non-sensitive metadata | Add audit failure behavior, retention and immutable storage review |
| P2 | Browser/session hardening | Helmet, explicit CORS, HttpOnly SameSite=Strict cookie | Review CSP, CSRF, cookie topology and deployment headers |
| P2 | Operational resilience | Health/readiness endpoints and CI typecheck/test/audit/build gates | Add alerting, backup/restore, outage and incident recovery exercises |

## CI commands

- `npm run typecheck`
- `npm test`
- `npm run build`
- `npm audit --omit=dev --audit-level=high`

Database-dependent authorization and tenant-isolation checks must use an isolated test database; do not treat unauthenticated smoke tests as proof of tenant isolation.


## Tax entity archival and filing lifecycle (replica-set integration tests)
- Open planned/in-progress/ready obligations prevent tax entity archival.
- Archival succeeds once every associated obligation is submitted or waived.
- Archived entities reject new filing obligations.
- A concurrent filing-creation/archive race serializes on the entity workflow revision: either creation wins and archival is rejected, or archival wins and creation is rejected.
- Filing creation + audit and entity update + audit are each transactionally consistent.
