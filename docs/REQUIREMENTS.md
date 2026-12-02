# Requirements Specification

## 1. Public Functional Requirements
- All primary public routes render server-side (`HTTP 200`), return genuine `HTTP 404` on unknown routes/slugs, and include semantic landmarks, breadcrumbs, and keyboard-accessible controls.
- Five interactive STEM concept simulations (`robotics-sensing-control`, `aerospace-lift-principles`, `electronic-circuit-logic`, `ai-perception-pipeline`, `mathematical-orbital-geometry`) execute smoothly with live `aria-live` readouts and zero external hardware telemetry claims.
- Partnership and Career forms default to `LIVE_FORMS_ENABLED=false` during concept preview and require explicit consent, validation, and idempotency keys.

## 2. Security & Privacy Requirements
- Hardened Firestore rules (`firestore.rules`) disallow wildcard writes, require `email_verified == true` for staff actions, validate field allowlists, and block public reads on `enquiries`, `applications`, `auditLogs`, and `staff`.
- Server-side `HttpOnly` signed session cookies (`SameSite=Lax`), CSRF origin/header verification (`X-Requested-With: Stemfield-Client`), per-IP rate limiting, sanitized error envelopes, and CSP headers.
- Strict separation between `editor` (read/draft) and `administrator` (publish, restore, archive, enquiries, applications, staff, audit, settings), plus last-active-administrator protection.
