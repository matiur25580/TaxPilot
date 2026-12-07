# Security baseline — implemented controls and limitations

## Implemented controls

- Node.js scrypt password hashing with unique random salts and timing-safe verification.
- HMAC-SHA256 signed short-lived access tokens with signature and expiry checks.
- Cryptographically random refresh tokens stored as SHA-256 digests; one-time atomic rotation and session revocation.
- HttpOnly, SameSite=Strict refresh cookie with narrow path; browser access token remains in memory in the included UI.
- Server-side active organization and membership lookup on tenant routes; organization IDs and `x-organization-id` are selectors, not authorization.
- Role checks for membership administration, audit access and tax-domain writes; owner/self-removal protections.
- Tenant-scoped entity and filing-obligation queries; same-tenant validation for entity references and assignees.
- Zod request validation, bounded JSON body size (32 KB), bounded pagination, Helmet headers, explicit CORS and disabled Express fingerprint.
- Generic authentication errors, structured redacted logs and tenant-scoped application audit events.
- Tax registration data boundary: only optional last-four display text and an opaque external vault reference are accepted; reference is never returned.
- Filing obligation status transitions validated server-side; submitted and waived are terminal.
- Liveness and MongoDB readiness endpoints.

## Important limitations and deployment requirements

- No MFA, SSO, password reset, email verification, rate limiting, account lockout, invitation delivery, CSRF token, managed secret integration, access-token key rotation, refresh-token family-wide replay detection, independent penetration test or tamper-proof audit ledger.
- Refresh-token reuse is rejected, but does not currently revoke the successor token family.
- Organization and owner-membership creation uses compensating cleanup rather than a MongoDB transaction; audit write failures can occur after the primary operation succeeds.
- Audit records are append-oriented by application convention, not cryptographically immutable.
- No tax calculation, invoice validation, statutory deadline engine, return preparation, filing submission, payment processing, reconciliation or government integration exists.
- Configure a unique high-entropy `ACCESS_TOKEN_SECRET` of at least 32 characters and `COOKIE_SECURE=true` in production. Use HTTPS and secured MongoDB networking/authentication.
- The refresh cookie is SameSite=Strict and intended for same-site deployment; cross-site deployment requires explicit CSRF and cookie architecture review.

## Tax entity and filing calendar safeguards

- Entity and filing-obligation reads/writes are filtered by the server-resolved organization ID.
- Tax entity creation/update and filing-obligation creation/update are restricted to owner, admin and tax_manager.
- Filing obligation references must point to an entity in the same organization; assignees must be active members of that organization.
- Status transitions are validated against the defined lifecycle; terminal statuses cannot be reopened.
- Due dates are user-entered planning data and are not legally validated by this software.
- No complete taxpayer identifiers or tax return payloads are handled by the current API.

Use synthetic data only. A production tax workflow requires privacy and retention review, a separately secured vault integration, authoritative deadline validation, independent security testing, backup/recovery procedures and operational monitoring.
