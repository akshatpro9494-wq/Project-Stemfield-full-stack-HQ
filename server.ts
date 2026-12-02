import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { checkProductionConfiguration, validateServerEnv } from './src/schemas/env.js';
import { createErrorResponse } from './src/lib/security.js';
import { renderSeoHeadTags } from './src/lib/seo.js';
import { createApiRouter } from './src/server/routes/api.js';
import { SessionService } from './src/server/auth/session.js';
import { StemfieldRepository } from './src/server/repositories/repository.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export interface CreatedServerContext {
  app: express.Express;
  repo: StemfieldRepository;
  sessionService: SessionService;
}

function buildSecurityHeaders(isProd: boolean, nonce: string) {
  const cspDirectives = [
    "default-src 'self'",
    isProd
      ? `script-src 'self' 'nonce-${nonce}' https://apis.google.com https://accounts.google.com`
      : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://accounts.google.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    isProd
      ? "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com"
      : "connect-src 'self' ws://localhost:* ws://127.0.0.1:* https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com",
    "frame-src https://accounts.google.com https://*.firebaseapp.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];
  return cspDirectives.join('; ');
}

export async function createAppServer(options?: {
  disableVite?: boolean;
  envOverrides?: Record<string, string | undefined>;
}): Promise<CreatedServerContext> {
  const env = validateServerEnv({
    ...process.env,
    ...(options?.envOverrides ?? {}),
  });

  const prodCheck = checkProductionConfiguration(env);
  if (!prodCheck.ready) {
    throw new Error(`Invalid production configuration: ${prodCheck.errors.join(' ')}`);
  }

  // The current repository is process-local. Never accept official data until durable storage exists.
  if (['production'].includes(env.APP_ENV) || env.LIVE_FORMS_ENABLED) {
    throw new Error('Official production writes require a durable repository and verified bot protection; not yet implemented.');
  }

  const repo = new StemfieldRepository(
    env.APP_ENV,
    env.COMPANY_APPROVAL_MODE,
    env.LIVE_FORMS_ENABLED,
    undefined,
    env.PUBLIC_DEMO_READ_ONLY
  );

  // Ephemeral random signing secret in dev/preview if SESSION_SECRET is unset (never a hardcoded string)
  const runtimeSecret =
    env.SESSION_SECRET && env.SESSION_SECRET.length >= 32
      ? env.SESSION_SECRET
      : crypto.randomBytes(32).toString('hex');
  const sessionService = new SessionService(runtimeSecret);

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const isProd = (options?.envOverrides?.NODE_ENV ?? process.env.NODE_ENV) === 'production' && !options?.disableVite;
  const forceNoIndexEnv =
    env.APP_ENV !== 'production' || env.COMPANY_APPROVAL_MODE !== 'approved_production';

  app.use((req, res, next) => {
    const nonce = crypto.randomBytes(16).toString('base64');
    res.locals.cspNonce = nonce;
    res.setHeader('Content-Security-Policy', buildSecurityHeaders(isProd, nonce));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=()'
    );
    if (forceNoIndexEnv || req.path.startsWith('/admin') || req.path.startsWith('/dev')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  // Public concept deployments must not accept personal data or allow shared demo state changes.
  if (env.PUBLIC_DEMO_READ_ONLY) {
    app.use('/api', (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
        const requestId = crypto.randomUUID();
        res.setHeader('X-Request-Id', requestId);
        res.setHeader('Cache-Control', 'no-store');
        res.status(403).json(createErrorResponse('PUBLIC_DEMO_READ_ONLY', 'This public concept is read-only. Live submissions and administrative changes are disabled.', requestId));
        return;
      }
      next();
    });
  }

  app.use(express.json({ limit: '256kb' }));

  // Mount API routes
  app.use('/api', createApiRouter(env, repo, sessionService));
  app.use('/api', (_req, res) => {
    const requestId = crypto.randomUUID();
    res.setHeader('X-Request-Id', requestId);
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).json(createErrorResponse('NOT_FOUND', 'API endpoint not found.', requestId));
  });

  // Robots.txt
  app.get('/robots.txt', (_req: Request, res: Response) => {
    res.type('text/plain');
    if (forceNoIndexEnv) {
      res.send('User-agent: *\nDisallow: /\n');
      return;
    }
    const baseUrl = env.APP_URL.replace(/\/+$/, '');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /admin/',
        'Disallow: /dev/',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  // Dynamic XML Sitemap (only published public entities, excluding admin/dev/drafts)
  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    const baseUrl = env.APP_URL.replace(/\/+$/, '');
    const pub = repo.getPublicSnapshot();
    const paths = [
      '/',
      '/about',
      '/ecosystem',
      ...pub.institutions.map((i) => `/ecosystem/${i.slug}`),
      '/solutions',
      ...pub.solutions.map((s) => `/solutions/${s.slug}`),
      '/innovation',
      ...pub.projects.map((p) => `/innovation/${p.slug}`),
      '/partnerships',
      '/contact',
      '/insights',
      ...pub.insights.map((ins) => `/insights/${ins.slug}`),
      '/careers',
      ...pub.jobs.map((j) => `/careers/${j.slug}`),
      '/privacy',
      '/terms',
    ];
    const urls = paths
      .map((p) => `  <url><loc>${baseUrl}${p === '/' ? '' : p}</loc></url>`)
      .join('\n');
    res.type('application/xml');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`
    );
  });

  if (options?.disableVite) {
    return { app, repo, sessionService };
  }

  let vite: import('vite').ViteDevServer | undefined;
  const resolveProjectPath = (...segments: string[]): string => {
    const fromDirname = path.resolve(__dirname, ...segments);
    if (fs.existsSync(fromDirname)) return fromDirname;
    return path.resolve(process.cwd(), ...segments);
  };

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = resolveProjectPath('dist');
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1d',
      })
    );
  }

  // SSR Catch-All for HTML Routes
  app.use('*', async (req: Request, res: Response) => {
    const url = req.originalUrl;
    try {
      const distHtmlPath = resolveProjectPath('dist/index.html');
      const rawHtmlPath = isProd ? distHtmlPath : resolveProjectPath('index.html');
      let template = fs.readFileSync(rawHtmlPath, 'utf-8');

      let renderFn: (
        u: string,
        snap: ReturnType<StemfieldRepository['getPublicSnapshot']>,
        base: string
      ) => { html: string; status: 200 | 404; seo: import('./src/lib/seo').RouteSeoMeta };

      if (!isProd && vite) {
        template = await vite.transformIndexHtml(url, template);
        const mod = await vite.ssrLoadModule('/src/entry-server.tsx');
        renderFn = mod.renderApp;
      } else {
        // Literal import lets Vercel's dependency tracer include the SSR bundle and its dependencies.
        const mod = await import('./dist-ssr/entry-server.js');
        renderFn = mod.renderApp as typeof renderFn;
      }

      const snapshot = repo.getPublicSnapshot();
      const baseUrl = env.APP_URL;
      const { html, status, seo } = renderFn(url, snapshot, baseUrl);
      const seoTags = renderSeoHeadTags(
        seo,
        baseUrl,
        forceNoIndexEnv || Boolean(seo.noindex)
      );

      const safeState = JSON.stringify(snapshot).replace(/</g, '\\u003c');
      const nonceAttr = isProd ? ` nonce="${res.locals.cspNonce}"` : '';

      // Replace static head metadata block from <title> through <!--SSR_HEAD-->
      const rendered = template
        .replace(/<title>[\s\S]*?<!--SSR_HEAD-->/, seoTags)
        .replace('<!--SSR_OUTLET-->', html)
        .replace(
          '<!--SSR_STATE-->',
          `<script${nonceAttr}>window.__INITIAL_STATE__ = ${safeState};</script>`
        );

      res.status(status).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(rendered);
    } catch (err) {
      if (vite && err instanceof Error) {
        vite.ssrFixStacktrace(err);
      }
      console.error('SSR render error:', err);
      res.status(500).set({ 'Content-Type': 'text/plain' }).end('Internal Server Error');
    }
  });

  return { app, repo, sessionService };
}

// Start HTTP listener when executed directly as entrypoint
const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const PORT = Number(process.env.PORT || 3000);
  createAppServer()
    .then(({ app }) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Stemfield Eduventures SSR server listening on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Server failed to start:', err);
      process.exit(1);
    });
}
