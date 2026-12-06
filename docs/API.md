# API reference — Milestone 1

Base API is served on port 4000. Errors use `{ error: { code, message } }`.

- `GET /health/live` — process liveness; does not require MongoDB.
- `GET /health/ready` — readiness; returns 503 until MongoDB is connected.
- `GET /api/v1/platform` — API name, version and implemented capabilities.

Unknown routes return 404 with `NOT_FOUND`. Invalid Zod payloads are normalized to 422 validation errors when domain routes are introduced. No tax calculation, filing, invoice validation, authentication or taxpayer-data endpoint exists in Milestone 1.
