# Security baseline — Milestone 2

## Implemented
- Passwords hashed with Node.js scrypt, unique random salts and timing-safe comparison.
- HMAC-SHA256 signed short-lived access tokens; signatures checked with timing-safe comparison.
- Cryptographically random opaque refresh tokens; only SHA-256 token digests are stored.
- Atomic one-time refresh-token replacement; active sessions checked on protected requests; logout revokes session records.
- HttpOnly, SameSite=Strict refresh cookie with narrow path; access token held in browser memory by the included UI.
- Organization membership looked up on the server for each tenant request. Client-provided organization IDs are selectors only.
- Role checks for member administration and audit reading; owner/self-removal protections.
- Unique organization slug and organization/account membership indexes; organization-scoped audit events.
- Zod request validation, generic auth errors, security headers, explicit CORS and redacted structured logs.

## Important limitations
- No MFA, SSO, password reset, email verification, rate limiting, account lockout, invitation delivery, CSRF token, secret manager, access-token key rotation, family-wide refresh replay detection, independent penetration test or tamper-proof audit ledger.
- Refresh-token reuse after rotation is rejected, but does not currently revoke the successor token family.
- Organization and owner-membership creation uses compensating cleanup, not a MongoDB transaction; audit write failures can occur after the primary operation succeeds.
- Audit records are append-oriented by application convention, not cryptographically immutable.
- No tax calculation, tax filing, invoice validation or government integration is implemented. Never use real taxpayer/banking data until a separate security and privacy review is complete.
- Set a unique high-entropy `ACCESS_TOKEN_SECRET` (at least 32 characters) and `COOKIE_SECURE=true` in production. Use HTTPS and secure MongoDB network/authentication settings.


## Milestone 3 tax entity safeguards
- Every entity query and write includes the organization ID resolved from the authenticated membership context; client-supplied organization IDs are selectors only.
- Read access is available to active members; create/update is restricted to owner, admin and tax_manager.
- The service does not accept complete tax identifiers. Only optional last-four display text and an opaque external vault reference are allowed; the reference is never returned in entity responses.
- Entity writes create audit events containing action, entity ID and non-sensitive classification metadata.
- This is not a tax product certification or compliance determination. Do not use real taxpayer information; production use requires a reviewed secure vault, data retention policy, privacy assessment and independent security testing.


## Milestone 4 filing calendar controls
- Every read/write requires a valid session and server-resolved active tenant membership; entity references and assignees are checked against that tenant.
- Assignees must be active organization members. Write operations are limited to owner/admin/tax_manager.
- Audit events capture obligation creation and updates without storing tax return payloads or taxpayer identifiers.
- Dates are user-entered planning data; the platform does not independently calculate legal due dates or submit filings. Confirm deadlines with authoritative sources before relying on them.
