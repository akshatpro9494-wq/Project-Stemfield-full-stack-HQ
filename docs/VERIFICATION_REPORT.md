# Verification Report (v2.1 — Living Emerald)

This report records the observed verification runs performed against the **Stemfield Eduventures Private Limited** corporate web platform and governance portal.

## 1. Static Analysis & Rules Hardening
- **Command**: `npm run lint` (`eslint firestore.rules && tsc --noEmit`)
- **Result**: Exit `0` (0 errors, 0 warnings)
- **Scope**:
  - `firestore.rules` validated with `@firebase/eslint-plugin-security-rules`.
  - Full client, SSR, Three.js feature modules, Express API, Vercel entry (`api/index.ts`), and test TypeScript codebase checked with `tsc --noEmit`.

## 2. Unit & Provenance Test Suite
- **Command**: `npm run test:unit` (`tsx --test tests/unit/*.test.ts`)
- **Result**: Exit `0` — **22 passed, 0 failed across 6 suites**
  - `Environment & Security Utilities`: 3/3 passed.
  - `Workflow State Machines & RBAC`: 5/5 passed.
  - `Public Search & SSR Route Resolution`: 2/2 passed.
  - `Firestore Security Rules Hardening Verification`: 5/5 passed.
  - `Three.js Physics & Math Pure Computations`: 5/5 passed (deterministic validation for robotics kinematics, aerospace lift/drag/stall regimes, Ohm’s law & safe thermal dissipation, AI perception confidence gating, Lissajous 3D point generation, and software WebGL quality-tier fallback).
  - `Authentic Media & Brand Provenance Manifest Verification`: 2/2 passed (asserting every brand mark in `/public/brand/` and every institutional photograph + `.webp` sibling in `/public/images/` exists cleanly on disk with zero missing or placeholder assets).

## 3. API & SSR Integration Test Suite
- **Command**: `npm run test:integration` (`tsx --test tests/integration/*.test.ts`)
- **Result**: Exit `0` — **5 passed, 0 failed across 1 suite**
  - `/api/health` availability without secret leakage.
  - `/api/enquiries` and `/api/applications` live gate & Synthetic Demonstration persistence with idempotency deduplication.
  - Admin session auth (`401`), Editor vs Administrator RBAC boundaries (`403`), optimistic revision conflict (`409`), provenance-gated publishing, last-admin protection (`409`), audit log retrieval, and sign-out revocation (`401`).
  - `/sitemap.xml` exclusion of `/admin/*`, `/dev/*`, and unpublished drafts.

## 4. Production Client + SSR Build (`vite` & Vercel Compatibility)
- **Build Command**: `npm run build` (`vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr`) -> Clean client (`dist/`) and SSR (`dist-ssr/`) compilation, code-splitting `three` cleanly into client chunks without SSR DOM leaks.
- **Vercel Deployment**: Verified `vercel.json` and serverless entry (`api/index.ts`) alongside path-resilient `server.ts` asset/dist discovery.

## 5. Browser, Three.js, Responsive & Landmark Audit (Playwright CLI / Chromium)
- **Routes Audited**: `/`, `/about`, `/ecosystem`, `/ecosystem/stemfield-international-school-vijay-nagar`, `/solutions`, `/innovation`, `/innovation/robotics-sensing-control`, `/partnerships`, `/insights`, `/careers`, `/contact`, `/dev/design-system`, `/admin/login` (plus Demo Administrator session -> `/admin/media`).
- **Viewports**: Desktop (`1440x900`) and Mobile (`390x844`) — `0` horizontal overflow (`scrollWidth <= innerWidth`) across every checked route.
- **Three.js & Fallback Behavior**:
  - Verified software WebGL (`SwiftShader`) throttling and clean `gl.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0)` synchronization (`0` WebGL errors/warnings).
  - Replaced deprecated `THREE.Clock()` usage across `HeroSculptureScene`, `EcosystemNetworkScene`, and `StemLabCanvas3D` with paused-aware `performance.now()` timing (`0` Three.js console warnings).
  - Verified header `3D On` / `3D Off` toggle cleanly unmounts all 3D `<canvas>` instances (`3 -> 0 -> 3`) and preserves accessible SVG fallbacks.
  - Verified interactive Robotics Lab range slider controls dynamically update Three.js joint posture and deterministic physics readouts (`+55 cm`, `100%`).
- **Media & Accessibility Checks**:
  - Scrolled `/` and secondary routes to verify every `<ResilientImage>` (`loading="lazy"`) resolves `complete === true && naturalWidth > 0` (`0` broken images).
  - Verified Media Gallery `Inspect` modal opens cleanly (`role="dialog"`) and closes on `Escape`.
  - Confirmed `h1` count (`1` per view), `<main>` landmarks across public and `/admin/login` views, `0` missing image `alt` attributes, `0` unlabelled inputs, and `0` unexpected console errors/warnings across all valid routes.

## 6. Corporate Pre-Production Disclosure
- `LIVE_FORMS_ENABLED` defaults to `false` and `COMPANY_APPROVAL_MODE` defaults to `preview_concept` until **Stemfield Eduventures Private Limited** completes statutory/legal review, configures Firebase service account credentials, sets `SESSION_SIGNING_SECRET`, provisions its initial administrator via `FIRST_ADMIN_PROVISION_TOKEN`, and enables verified bot protection.
