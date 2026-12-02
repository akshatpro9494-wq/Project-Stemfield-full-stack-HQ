# Vercel Deployment Runbook

## 1. Repository Files

- `vercel.json`: Routes `/api/*`, `/sitemap.xml`, `/robots.txt`, and dynamic SSR routes to `api/index.ts` (Node.js 22 runtime, `includeFiles: ["dist/index.html", "dist-ssr/**"]`) while serving `/brand/*`, `/images/*`, and `/assets/*` directly from `dist/` via Vercel Edge CDN.
- `api/index.ts`: Caches a single `createAppServer({ envOverrides: { NODE_ENV: 'production' } })` Express instance across warm invocations.
- `package.json`: Defines `"vercel-build": "npm run build"` and `"engines": { "node": "22.x" }`.

## 2. Required Vercel Environment Variables

Configure these in **Vercel Project Settings -> Environment Variables**:

- `APP_ENV="production"` (or `"preview"` during staging)
- `APP_URL="https://your-domain.vercel.app"`
- `COMPANY_APPROVAL_MODE="approved_production"` (only after formal legal sign-off; otherwise `"preview_concept"`)
- `LIVE_FORMS_ENABLED="false"` (set `"true"` only alongside valid bot protection)
- `SESSION_SECRET="<32+ random character cryptographic secret>"`
- `BOT_PROTECTION_PROVIDER="turnstile"` (or `"recaptcha"`, or `"none"` when `LIVE_FORMS_ENABLED="false"`)
- `BOT_PROTECTION_SECRET="<secret>"`
- `FIREBASE_PROJECT_ID="<firebase project id>"`
- `FIREBASE_SERVICE_ACCOUNT_JSON="<minified service account JSON>"`
- `VITE_FIREBASE_*` public web SDK values if connecting to an external Firebase Auth web project.

## Public concept deployment

Use `APP_ENV=preview`, `COMPANY_APPROVAL_MODE=preview_concept`, `LIVE_FORMS_ENABLED=false`, `PUBLIC_DEMO_READ_ONLY=true`. All mutating API requests are blocked before JSON parsing. Public enquiry and career walkthroughs use fictional data locally, never contacting the server; staff sign-in is disabled. Indexing is deliberately disabled. This is public hosting, not an authorized live corporate service. Install with `bun install --frozen-lockfile` (Bun 1.4.4 observed in Vercel), build client and SSR, run lint/typecheck and both test suites.
