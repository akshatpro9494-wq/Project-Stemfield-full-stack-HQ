# Stemfield Eduventures Private Limited — Corporate Web Platform (v2.1)

Corporate digital headquarters, Educational Ecosystem directory, Interactive 3D STEM Showcase, institutional partnership workflows, and Staff CMS & Governance Portal for **Stemfield Eduventures Private Limited** ("Fields of Possibility" · *Education beyond boundaries.*).

## Experience Upgrade v2.1 Highlights

- **Living Emerald Visual System**: Upgraded color tokens (`#091F1A` Obsidian Forest, `#0D7452` Signature Emerald, `#37B88A` Fresh Jade, `#FAF9F5` Warm Porcelain, `#E3EDE7` Mist Sage, `#C5A66B` Champagne Brass) with local Manrope + Source Sans 3 typography and WCAG AA+ contrast compliance.
- **Authentic Media & Official Brand Marks**: 17 locally verified school, Skill Lab, sports academy, Dubai Business Bay, and leadership images (`/public/images/`) with `.webp` siblings + 6 official institutional logos (`/public/brand/`) enforcing strict light/dark surface polarity.
- **Interactive 3D & Accessible Fallbacks**: Dynamically imported Three.js experiences (Hero Orbital Sculpture, Ecosystem 3D Constellation, and all 5 STEM Laboratory models) with software WebGL adaptation, visibility auto-pause, `prefers-reduced-motion` detection, and a persisted `3D On / 3D Off` accessibility toggle in the header.
- **Express + Vite SSR + Vercel & Firebase Ready**: Real `200`/`404` SSR routing, RBAC CMS portal (`/admin`), Vercel serverless adapter (`api/index.ts`, `vercel.json`), and hardened Firestore rules (`firestore.rules`).

## Development & Verification Commands

```bash
npm install
npm run dev              # Express SSR + Vite dev server on port 3000
npm run lint             # Lints firestore.rules and runs tsc --noEmit
npm run test:unit        # Unit tests (core security, workflows, 3D math, media manifest)
npm run test:integration # Integration tests (API, RBAC, CMS revisions, sitemap)
npm run build            # Client (dist/) and SSR (dist-ssr/) production build
npm run start            # Production server on port 3000
```

## Documentation Index

- `docs/DESIGN_SYSTEM.md` — Living Emerald v2.1 tokens, typography, logo polarity, and UI primitives
- `docs/ASSET_PROVENANCE.md` — Verified photograph manifest, WebP sizes, and source URLs
- `docs/THREEJS_PERFORMANCE.md` — SSR isolation, adaptive software WebGL pacing, and disposal design
- `docs/ARCHITECTURE.md` — Express + Vite SSR architecture, Firestore schema, auth/RBAC, and API contracts
- `docs/CONTENT_SOURCES.md` — Verified vs unverified entity distinctions and legal entity rules
- `docs/VERCEL_DEPLOYMENT.md` — Vercel serverless SSR + CDN configuration
- `docs/FIREBASE_PRODUCTION.md` — Firebase Admin, client auth, and production cutover checklist
- `docs/VERIFICATION_REPORT.md` — Executed test, build, accessibility, and Playwright browser audit
