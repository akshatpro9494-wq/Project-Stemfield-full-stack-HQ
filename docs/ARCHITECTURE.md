# Architecture Overview (v2.1)

## 1. Express + Vite SSR & Vercel Dual-Target Runtime
- **Local / AI Studio Node Server (`server.ts`)**: Mounts `/api/*` (`src/server/routes/api.ts`), `/sitemap.xml`, `/robots.txt`, Vite dev middleware (in dev) or built static assets (`dist/`), and SSR rendering (`src/entry-server.tsx` -> `dist-ssr/entry-server.js`) using React `renderToString` + `StaticRouter`. Unknown routes or missing detail slugs return genuine `HTTP 404` + `noindex`.
- **Vercel Serverless Entry (`api/index.ts` + `vercel.json`)**: Reuses `createAppServer({ envOverrides: { NODE_ENV: 'production' } })` with warm-invocation caching while Vercel Edge CDN serves `/brand/*`, `/images/*`, and `/assets/*` directly from `dist/`.

## 2. Dynamic Client-Side Three.js Layer (`src/features/three/` & `src/features/innovation/`)
- Pure mathematical/physics computations reside in `src/features/three/threePhysics.ts` and are unit-tested independently via `node:test`.
- Interactive 3D modules (`HeroSculptureCanvas`, `EcosystemNetwork3D`, `StemLabCanvas3D`) are dynamically imported inside `useEffect` only when `shouldRender3D` (`!prefersReducedMotion && !userDisabled3D`) is true, keeping SSR fast and safe.
- `ThreeCapabilities.ts` probes `webgl2`/`webgl` and adapts antialiasing, DPR, shadow maps, tessellation, and `gl.fenceSync` throttling automatically when software WebGL (`SwiftShader`/`llvmpipe`) is active.

## 3. Authentication, RBAC & Data Persistence
- Google Sign-In (`src/lib/firebaseClient.ts`) -> Server ID Token verification -> HMAC-SHA256 `HttpOnly` session cookie (`sf_admin_session`) with `visitor` / `editor` / `administrator` enforcement.
- **Firestore Project**: `nimble-groove-w5v9p` · Database ID: `ai-studio-d55fa42a-d37a-45f7-a719-b5fea46d50aa` (`firestore.rules` linted and deployed).
- **Repository (`src/server/repositories/repository.ts`)**: Optimistic revision checks (`409 REVISION_CONFLICT`), publication approval gates, status state machines, last-admin protection (`409 LAST_ADMIN_PROTECTED`), idempotency keys, and per-IP rate limiting.
