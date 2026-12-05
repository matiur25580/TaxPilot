# Security baseline — Milestone 1

Implemented: Helmet security headers, explicit CORS origin, credentials-aware CORS policy, bounded 32 KB JSON body parser, disabled Express fingerprint, Zod environment validation, Pino redaction for authorization/cookies and likely taxpayer/banking identifiers, stable generic API errors and dependency readiness checks.

Operational requirements: keep .env out of source control, use TLS in deployed environments, restrict CORS to trusted origins, protect MongoDB with authentication/network controls, rotate credentials, monitor dependency advisories and back up data. This milestone has no authentication, authorization, tenant isolation, rate limiting, secret manager, encryption/key management, tamper-proof audit storage, independent security review or tax-domain safeguards. Do not use real taxpayer, bank, invoice or filing data in this foundation release.
