# Implementation & Rollout Roadmap

## Phase 1 — Preview Concept Architecture (Complete)
- Design system tokens, wordmark, geometric field motif, and core UI primitives.
- Public corporate routes, ecosystem directory, solutions catalog, and 5 interactive STEM simulations.
- Authenticated Admin Portal with CMS draft/revision/publish/restore/archive, enquiry triage, career workflows, staff RBAC, audit logging, and governance settings.
- Hardened Firestore rules (`firestore.rules`) and SSR Express runtime.

## Phase 2 — Corporate Verification & Content Sign-Off (Pending Stakeholder Action)
- Confirm official statutory extract, corporate registered office address, email, and telephone.
- Replace provisional Privacy Notice and Terms of Use with counsel-approved legal documents.
- Supply verified institutional photography to replace illustrative concept visuals where appropriate.

## Phase 3 — Production Activation
- Provision `FIREBASE_SERVICE_ACCOUNT_JSON`, strong `SESSION_SECRET`, and `BOT_PROTECTION_PROVIDER` (`turnstile`/`recaptcha`).
- Provision initial administrator via `FIRST_ADMIN_PROVISION_TOKEN`.
- Switch `APP_ENV=production`, `COMPANY_APPROVAL_MODE=approved_production`, and `LIVE_FORMS_ENABLED=true`.
