# Firestore Security Specification (Phase 0 — Payload-First Security TDD)

## 1. Data Invariants
1. **Default Deny**: Every unmatched path is denied (`allow read, write: if false;`).
2. **PII Isolation**: `enquiries`, `applications`, `staff`, `auditLogs`, `rateLimits`, `contentDrafts`, and `contentRevisions` contain private or operational data and are NEVER publicly readable (`get` or `list`) from unauthenticated or non-privileged clients.
3. **Public/Draft Separation**: Unauthenticated reads (`get`/`list`) are restricted to `publishedContent`, `media`, and published public records (`institutions`, `solutions`, `projects`, `articles`, `events`, `jobs`) ONLY when `resource.data.status == 'published'` (or `vacancyStatus == 'open'` for public jobs).
4. **No Self-Assigned Roles or Privilege Escalation**: Users cannot write to `/staff/{uid}` or promote themselves to `editor` or `administrator`. Only verified active administrators (`isAdmin()`) can manage staff, and `email_verified == true` is mandatory.
5. **Strict Key & Size Bounds**: Every `create` and `update` validates document IDs (`^[a-zA-Z0-9_-]+$`, <= 128 chars), enforces `hasAll` + `hasOnly` on creates, and `affectedKeys().hasOnly(...)` on updates.
6. **Temporal Integrity**: `createdAt` and `updatedAt` must match `request.time`; `createdAt` is immutable on update.
7. **Terminal State / Open Vacancy Guard**: Public client writes to `enquiries` and `applications` are blocked by rules so all public submissions MUST flow through the server API (which enforces bot-protection, rate limits, idempotency, open-vacancy validation, and `LIVE_FORMS_ENABLED` governance).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `get` on `/enquiries/enq_1` -> DENIED.
2. Unauthenticated `list` on `/applications` -> DENIED.
3. Unauthenticated `get` on `/contentDrafts/draft_1` -> DENIED.
4. Non-staff signed-in user attempting `create` on `/staff/{uid}` with `role: 'administrator'` -> DENIED (self-privilege escalation).
5. Unverified email (`email_verified: false`) attempting any staff write -> DENIED.
6. Editor attempting `create` or `update` on `/publishedContent/{id}` -> DENIED (editors cannot publish).
7. Editor attempting `read` on `/enquiries/{id}` or `/auditLogs/{id}` -> DENIED.
8. Staff member attempting Shadow Update with extra field `isAdminOverride: true` on `/contentDrafts/{id}` -> DENIED (`hasOnly` rejection).
9. Malicious 1.5KB document ID string on `/contentDrafts/{longId}` -> DENIED (`isValidId` rejection).
10. Client attempting to overwrite `createdAt` with backdated timestamp on `/contentDrafts/{id}` -> DENIED (`request.time` & immutability guard).
11. Unauthenticated client attempting `list` on `/publishedContent` without `status == 'published'` filter (or trying to scrape drafts) -> DENIED (`resource.data.status == 'published'`).
12. Signed-in visitor attempting `create` directly on `/auditLogs/fake_log` -> DENIED (audit logs are server/admin-only immutable records).
