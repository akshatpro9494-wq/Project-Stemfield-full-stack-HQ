import crypto from 'node:crypto';
import express, { type Request, type Response } from 'express';
import { createErrorResponse, createSuccessResponse, sanitizeServerError } from '../../lib/security.js';
import { searchPublicContent } from '../../lib/search.js';
import {
  ApplicationSubmissionSchema,
  ApplicationUpdateSchema,
  ContentDraftCreateSchema,
  ContentDraftUpdateSchema,
  ContentPublishSchema,
  ContentRestoreSchema,
  EnquirySubmissionSchema,
  EnquiryUpdateSchema,
  MediaUpdateSchema,
  SettingsUpdateSchema,
  StaffCreateSchema,
  StaffUpdateSchema,
  VacancyCreateSchema,
} from '../../schemas/validation.js';
import type { ServerEnv } from '../../schemas/env.js';
import {
  clearSessionCookieHeader,
  createAuthMiddleware,
  isRequestHttps,
  parseCookies,
  SESSION_COOKIE_NAME,
  SessionService,
  setSessionCookieHeader,
  verifyCsrfMutation,
  type AuthenticatedRequest,
} from '../auth/session.js';
import { getFirebaseClientConfig, verifyFirebaseIdToken } from '../firebaseAdmin.js';
import { DomainError, type StemfieldRepository } from '../repositories/repository.js';

export function createApiRouter(
  env: ServerEnv,
  repo: StemfieldRepository,
  sessionService: SessionService
) {
  const router = express.Router();

  router.use((req: AuthenticatedRequest, res, next) => {
    const reqId = crypto.randomUUID();
    req.requestId = reqId;
    res.setHeader('X-Request-Id', reqId);
    next();
  });

  // 1. Health endpoint (never exposes secrets)
  router.get('/health', (req: AuthenticatedRequest, res: Response) => {
    const fbConfig = getFirebaseClientConfig();
    const settings = repo.getSettings();
    res.setHeader('Cache-Control', 'no-store');
    res.json(
      createSuccessResponse(
        {
          status: 'ok',
          environment: env.APP_ENV,
          companyApprovalMode: settings.companyApprovalMode,
          liveFormsEnabled: settings.liveFormsEnabled,
          firebaseConfigured: Boolean(fbConfig.projectId && fbConfig.firestoreDatabaseId),
          persistenceMode: env.FIREBASE_SERVICE_ACCOUNT_JSON
            ? 'firebase-admin-firestore'
            : 'isolated-preview-repository',
        },
        req.requestId!
      )
    );
  });

  // 2. Public bootstrap snapshot
  router.get('/public/bootstrap', (req: AuthenticatedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=3600');
    res.json(createSuccessResponse(repo.getPublicSnapshot(), req.requestId!));
  });

  // 3. Global public search
  router.get('/search', (req: AuthenticatedRequest, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const category = typeof req.query.category === 'string' ? req.query.category : 'all';
    const limitRaw = typeof req.query.limit === 'string' ? Number(req.query.limit) : 20;
    const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 50) : 20;

    const pub = repo.getPublicSnapshot();
    const results = searchPublicContent(
      {
        institutions: pub.institutions,
        solutions: pub.solutions,
        projects: pub.projects,
        insights: pub.insights,
        jobs: pub.jobs,
      },
      q,
      category,
      limit
    );

    res.setHeader('Cache-Control', 'public, max-age=30');
    res.json(
      createSuccessResponse(
        {
          query: q,
          category,
          total: results.length,
          results,
        },
        req.requestId!
      )
    );
  });

  // 4. Institutional / General Enquiry Submission
  router.post('/enquiries', (req: AuthenticatedRequest, res: Response) => {
    const requestId = req.requestId!;
    if (!verifyCsrfMutation(req)) {
      res.status(403).json(createErrorResponse('CSRF_REJECTED', 'Invalid request origin.', requestId));
      return;
    }

    const ipKey = `enq:${req.ip || 'unknown'}`;
    if (!repo.checkRateLimit(ipKey, 15, 60_000)) {
      res
        .status(429)
        .json(
          createErrorResponse(
            'RATE_LIMITED',
            'Too many enquiry requests. Please wait a minute before trying again.',
            requestId
          )
        );
      return;
    }

    const parsed = EnquirySubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json(
          createErrorResponse(
            'VALIDATION_ERROR',
            parsed.error.issues[0]?.message || 'Invalid enquiry submission.',
            requestId,
            parsed.error.issues
          )
        );
      return;
    }

    try {
      const result = repo.submitEnquiry(parsed.data);
      res.status(result.deduplicated ? 200 : 201).json(
        createSuccessResponse(
          {
            referenceCode: result.enquiry.referenceCode,
            status: result.enquiry.status,
            isDemoSubmission: result.enquiry.isDemoSubmission,
            deduplicated: result.deduplicated,
            createdAt: result.enquiry.createdAt,
          },
          requestId
        )
      );
    } catch (err) {
      const safe = sanitizeServerError(err);
      res.status(safe.status).json(createErrorResponse(safe.code, safe.message, requestId));
    }
  });

  // 5. Career Application Submission
  router.post('/applications', (req: AuthenticatedRequest, res: Response) => {
    const requestId = req.requestId!;
    if (!verifyCsrfMutation(req)) {
      res.status(403).json(createErrorResponse('CSRF_REJECTED', 'Invalid request origin.', requestId));
      return;
    }

    const ipKey = `app:${req.ip || 'unknown'}`;
    if (!repo.checkRateLimit(ipKey, 10, 60_000)) {
      res
        .status(429)
        .json(
          createErrorResponse(
            'RATE_LIMITED',
            'Too many application requests. Please wait before trying again.',
            requestId
          )
        );
      return;
    }

    const parsed = ApplicationSubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json(
          createErrorResponse(
            'VALIDATION_ERROR',
            parsed.error.issues[0]?.message || 'Invalid application submission.',
            requestId,
            parsed.error.issues
          )
        );
      return;
    }

    try {
      const result = repo.submitApplication(parsed.data);
      res.status(result.deduplicated ? 200 : 201).json(
        createSuccessResponse(
          {
            referenceCode: result.application.referenceCode,
            jobTitle: result.application.jobTitle,
            status: result.application.status,
            isDemoSubmission: result.application.isDemoSubmission,
            deduplicated: result.deduplicated,
            createdAt: result.application.createdAt,
          },
          requestId
        )
      );
    } catch (err) {
      const safe = sanitizeServerError(err);
      res.status(safe.status).json(createErrorResponse(safe.code, safe.message, requestId));
    }
  });

  // 6. Auth Session Endpoints
  router.get('/auth/session', (req: AuthenticatedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, private, max-age=0');
    const cookies = parseCookies(req.headers.cookie);
    const payload = sessionService.verifySessionToken(cookies[SESSION_COOKIE_NAME]);
    if (!payload) {
      res.json(
        createSuccessResponse(
          {
            authenticated: false,
            staff: null,
            demoLoginAvailable: env.APP_ENV !== 'production' && process.env.PUBLIC_DEMO_READ_ONLY !== 'true',
            firstAdminProvisioningRequired: process.env.PUBLIC_DEMO_READ_ONLY !== 'true' && !repo.hasAnyActiveAdmin(),
          },
          req.requestId!
        )
      );
      return;
    }
    const staff = repo.getStaffByUid(payload.uid);
    if (!staff || !staff.active) {
      res.json(
        createSuccessResponse(
          {
            authenticated: false,
            staff: null,
            demoLoginAvailable: env.APP_ENV !== 'production' && process.env.PUBLIC_DEMO_READ_ONLY !== 'true',
            firstAdminProvisioningRequired: process.env.PUBLIC_DEMO_READ_ONLY !== 'true' && !repo.hasAnyActiveAdmin(),
          },
          req.requestId!
        )
      );
      return;
    }
    res.json(
      createSuccessResponse(
        {
          authenticated: true,
          isDemoSession: payload.isDemoSession,
          staff,
          demoLoginAvailable: env.APP_ENV !== 'production' && process.env.PUBLIC_DEMO_READ_ONLY !== 'true',
          firstAdminProvisioningRequired: process.env.PUBLIC_DEMO_READ_ONLY !== 'true' && !repo.hasAnyActiveAdmin(),
        },
        req.requestId!
      )
    );
  });

  router.post('/auth/session', async (req: AuthenticatedRequest, res: Response) => {
    const requestId = req.requestId!;
    res.setHeader('Cache-Control', 'no-store, private, max-age=0');
    if (!verifyCsrfMutation(req)) {
      res.status(403).json(createErrorResponse('CSRF_REJECTED', 'Invalid request origin.', requestId));
      return;
    }

    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken : '';
    if (!idToken) {
      res.status(400).json(createErrorResponse('MISSING_TOKEN', 'Firebase ID token is required.', requestId));
      return;
    }

    try {
      const decoded = await verifyFirebaseIdToken(idToken, env.FIREBASE_PROJECT_ID || undefined);
      if (!decoded.email || decoded.email_verified !== true) {
        res
          .status(403)
          .json(
            createErrorResponse(
              'UNVERIFIED_EMAIL',
              'A verified Google email address is required.',
              requestId
            )
          );
        return;
      }

      const staff =
        repo.getStaffByUid(decoded.uid) || repo.getStaffByEmail(decoded.email);
      if (!staff || !staff.active) {
        res
          .status(403)
          .json(
            createErrorResponse(
              'STAFF_NOT_AUTHORIZED',
              'Your account is verified by Google, but is not authorized in the Stemfield staff registry.',
              requestId
            )
          );
        return;
      }

      const sessionToken = sessionService.signSession(staff, false);
      setSessionCookieHeader(res, sessionToken, isRequestHttps(req));
      res.json(createSuccessResponse({ authenticated: true, staff, isDemoSession: false }, requestId));
    } catch (err) {
      const safe = sanitizeServerError(err);
      res
        .status(safe.status === 500 ? 401 : safe.status)
        .json(
          createErrorResponse(
            safe.status === 500 ? 'INVALID_ID_TOKEN' : safe.code,
            safe.status === 500 ? 'Unable to verify Firebase ID token.' : safe.message,
            requestId
          )
        );
    }
  });

  router.post('/auth/bootstrap-admin', async (req: AuthenticatedRequest, res: Response) => {
    const requestId = req.requestId!;
    res.setHeader('Cache-Control', 'no-store, private, max-age=0');
    if (!verifyCsrfMutation(req)) {
      res.status(403).json(createErrorResponse('CSRF_REJECTED', 'Invalid request origin.', requestId));
      return;
    }
    if (!env.FIRST_ADMIN_PROVISION_TOKEN) {
      res
        .status(403)
        .json(
          createErrorResponse(
            'PROVISION_TOKEN_UNCONFIGURED',
            'FIRST_ADMIN_PROVISION_TOKEN is not configured on the server.',
            requestId
          )
        );
      return;
    }

    const provisionToken =
      typeof req.body?.provisionToken === 'string' ? req.body.provisionToken : '';
    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken : '';

    const a = Buffer.from(provisionToken);
    const b = Buffer.from(env.FIRST_ADMIN_PROVISION_TOKEN);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(403).json(createErrorResponse('INVALID_PROVISION_TOKEN', 'Invalid provisioning token.', requestId));
      return;
    }

    try {
      const decoded = await verifyFirebaseIdToken(idToken, env.FIREBASE_PROJECT_ID || undefined);
      if (!decoded.email || decoded.email_verified !== true) {
        res.status(403).json(createErrorResponse('UNVERIFIED_EMAIL', 'Verified email required.', requestId));
        return;
      }
      const admin = repo.provisionFirstAdmin(
        decoded.uid,
        decoded.email,
        decoded.name || decoded.email
      );
      const sessionToken = sessionService.signSession(admin, false);
      setSessionCookieHeader(res, sessionToken, isRequestHttps(req));
      res.status(201).json(createSuccessResponse({ authenticated: true, staff: admin }, requestId));
    } catch (err) {
      const safe = sanitizeServerError(err);
      res.status(safe.status).json(createErrorResponse(safe.code, safe.message, requestId));
    }
  });

  // Isolated Preview Synthetic Staff Sign-In (strictly blocked in production)
  router.post('/auth/demo-session', (req: AuthenticatedRequest, res: Response) => {
    const requestId = req.requestId!;
    res.setHeader('Cache-Control', 'no-store, private, max-age=0');
    if (!verifyCsrfMutation(req)) {
      res.status(403).json(createErrorResponse('CSRF_REJECTED', 'Invalid request origin.', requestId));
      return;
    }
    if (env.APP_ENV === 'production') {
      res
        .status(403)
        .json(
          createErrorResponse(
            'DEMO_AUTH_DISABLED',
            'Synthetic demo authentication is disabled in production.',
            requestId
          )
        );
      return;
    }

    const role = req.body?.role === 'editor' ? 'editor' : 'administrator';
    const uid = role === 'editor' ? 'demo-editor' : 'demo-admin';
    const staff = repo.getStaffByUid(uid);
    if (!staff) {
      res.status(404).json(createErrorResponse('DEMO_STAFF_MISSING', 'Demo staff fixture missing.', requestId));
      return;
    }
    const sessionToken = sessionService.signSession(staff, true);
    setSessionCookieHeader(res, sessionToken, isRequestHttps(req));
    res.json(createSuccessResponse({ authenticated: true, staff, isDemoSession: true }, requestId));
  });

  router.delete('/auth/session', (req: AuthenticatedRequest, res: Response) => {
    const requestId = req.requestId!;
    res.setHeader('Cache-Control', 'no-store, private, max-age=0');
    if (!verifyCsrfMutation(req)) {
      res.status(403).json(createErrorResponse('CSRF_REJECTED', 'Invalid request origin.', requestId));
      return;
    }
    const cookies = parseCookies(req.headers.cookie);
    sessionService.revokeToken(cookies[SESSION_COOKIE_NAME]);
    clearSessionCookieHeader(res, isRequestHttps(req));
    res.json(createSuccessResponse({ signedOut: true }, requestId));
  });

  // 7. Admin Overview & Catalog Views
  router.get(
    '/admin/overview',
    createAuthMiddleware(sessionService, repo, 'draft:read'),
    (req: AuthenticatedRequest, res: Response) => {
      res.json(createSuccessResponse(repo.getOverviewMetrics(), req.requestId!));
    }
  );

  router.get(
    '/admin/catalog',
    createAuthMiddleware(sessionService, repo, 'draft:read'),
    (req: AuthenticatedRequest, res: Response) => {
      res.json(
        createSuccessResponse(
          {
            institutions: repo.listInstitutions(),
            solutions: repo.listSolutions(),
            insights: repo.listInsights(),
          },
          req.requestId!
        )
      );
    }
  );

  // 8. Admin Content CMS Endpoints
  router.get(
    '/admin/content',
    createAuthMiddleware(sessionService, repo, 'draft:read'),
    (req: AuthenticatedRequest, res: Response) => {
      const type = typeof req.query.type === 'string' ? req.query.type : 'all';
      const search = typeof req.query.search === 'string' ? req.query.search : '';
      res.json(createSuccessResponse({ items: repo.listDrafts({ type, search }) }, req.requestId!));
    }
  );

  router.get(
    '/admin/content/:id',
    createAuthMiddleware(sessionService, repo, 'draft:read'),
    (req: AuthenticatedRequest, res: Response) => {
      try {
        const id = String(req.params.id);
        const item = repo.getDraft(id);
        const revisions = repo.getRevisionsForContent(id);
        res.json(createSuccessResponse({ item, revisions }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.post(
    '/admin/content',
    createAuthMiddleware(sessionService, repo, 'draft:write'),
    (req: AuthenticatedRequest, res: Response) => {
      const parsed = ContentDraftCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json(
            createErrorResponse(
              'VALIDATION_ERROR',
              parsed.error.issues[0]?.message || 'Invalid content draft.',
              req.requestId!,
              parsed.error.issues
            )
          );
        return;
      }
      try {
        const staff = req.staffMember!;
        const created = repo.createDraft(
          { uid: staff.uid, email: staff.email, role: staff.role },
          parsed.data
        );
        res.status(201).json(createSuccessResponse({ item: created }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.patch(
    '/admin/content/:id',
    createAuthMiddleware(sessionService, repo, 'draft:write'),
    (req: AuthenticatedRequest, res: Response) => {
      const parsed = ContentDraftUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json(
            createErrorResponse(
              'VALIDATION_ERROR',
              parsed.error.issues[0]?.message || 'Invalid draft update.',
              req.requestId!,
              parsed.error.issues
            )
          );
        return;
      }
      try {
        const staff = req.staffMember!;
        const updated = repo.updateDraft(
          { uid: staff.uid, email: staff.email, role: staff.role },
          String(req.params.id),
          parsed.data
        );
        res.json(createSuccessResponse({ item: updated }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.post(
    '/admin/content/:id/publish',
    createAuthMiddleware(sessionService, repo, 'content:publish'),
    async (req: AuthenticatedRequest, res: Response) => {
      const parsed = ContentPublishSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json(createErrorResponse('VALIDATION_ERROR', 'expectedRevision is required.', req.requestId!));
        return;
      }
      try {
        const staff = req.staffMember!;
        const result = await repo.publishDraft(
          { uid: staff.uid, email: staff.email, role: staff.role },
          String(req.params.id),
          parsed.data.expectedRevision,
          parsed.data.note
        );
        res.json(createSuccessResponse(result, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.post(
    '/admin/content/:id/restore',
    createAuthMiddleware(sessionService, repo, 'content:restore'),
    (req: AuthenticatedRequest, res: Response) => {
      const parsed = ContentRestoreSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json(createErrorResponse('VALIDATION_ERROR', 'targetRevision and expectedRevision required.', req.requestId!));
        return;
      }
      try {
        const staff = req.staffMember!;
        const restored = repo.restoreRevision(
          { uid: staff.uid, email: staff.email, role: staff.role },
          String(req.params.id),
          parsed.data.targetRevision,
          parsed.data.expectedRevision,
          parsed.data.note
        );
        res.json(createSuccessResponse({ item: restored }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.post(
    '/admin/content/:id/archive',
    createAuthMiddleware(sessionService, repo, 'content:archive'),
    (req: AuthenticatedRequest, res: Response) => {
      try {
        const staff = req.staffMember!;
        const archived = repo.archiveContent(
          { uid: staff.uid, email: staff.email, role: staff.role },
          String(req.params.id)
        );
        res.json(createSuccessResponse({ item: archived }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  // 9. Admin Enquiries
  router.get(
    '/admin/enquiries',
    createAuthMiddleware(sessionService, repo, 'enquiries:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      const status = typeof req.query.status === 'string' ? req.query.status : 'all';
      const category = typeof req.query.category === 'string' ? req.query.category : 'all';
      const search = typeof req.query.search === 'string' ? req.query.search : '';
      res.json(
        createSuccessResponse(
          { items: repo.listEnquiries({ status, category, search }) },
          req.requestId!
        )
      );
    }
  );

  router.patch(
    '/admin/enquiries/:id',
    createAuthMiddleware(sessionService, repo, 'enquiries:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      const parsed = EnquiryUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json(createErrorResponse('VALIDATION_ERROR', 'Invalid enquiry update.', req.requestId!));
        return;
      }
      try {
        const staff = req.staffMember!;
        const updated = repo.updateEnquiry(
          { uid: staff.uid, email: staff.email, role: staff.role },
          String(req.params.id),
          parsed.data
        );
        res.json(createSuccessResponse({ item: updated }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.delete(
    '/admin/enquiries/:id',
    createAuthMiddleware(sessionService, repo, 'enquiries:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      try {
        const staff = req.staffMember!;
        repo.deleteEnquiry({ uid: staff.uid, email: staff.email, role: staff.role }, String(req.params.id));
        res.json(createSuccessResponse({ deleted: true }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  // 10. Admin Careers & Applications
  router.get(
    '/admin/careers',
    createAuthMiddleware(sessionService, repo, 'careers:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      res.json(createSuccessResponse({ items: repo.listAllJobs() }, req.requestId!));
    }
  );

  router.post(
    '/admin/careers',
    createAuthMiddleware(sessionService, repo, 'careers:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      const parsed = VacancyCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json(
            createErrorResponse(
              'VALIDATION_ERROR',
              parsed.error.issues[0]?.message || 'Invalid vacancy.',
              req.requestId!
            )
          );
        return;
      }
      try {
        const staff = req.staffMember!;
        const job = repo.createJob({ uid: staff.uid, email: staff.email, role: staff.role }, parsed.data);
        res.status(201).json(createSuccessResponse({ item: job }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.patch(
    '/admin/careers/:id',
    createAuthMiddleware(sessionService, repo, 'careers:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      try {
        const staff = req.staffMember!;
        const updated = repo.updateJob(
          { uid: staff.uid, email: staff.email, role: staff.role },
          String(req.params.id),
          req.body
        );
        res.json(createSuccessResponse({ item: updated }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.get(
    '/admin/applications',
    createAuthMiddleware(sessionService, repo, 'applications:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      const status = typeof req.query.status === 'string' ? req.query.status : 'all';
      const jobId = typeof req.query.jobId === 'string' ? req.query.jobId : 'all';
      res.json(createSuccessResponse({ items: repo.listApplications({ status, jobId }) }, req.requestId!));
    }
  );

  router.patch(
    '/admin/applications/:id',
    createAuthMiddleware(sessionService, repo, 'applications:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      const parsed = ApplicationUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json(createErrorResponse('VALIDATION_ERROR', 'Invalid application update.', req.requestId!));
        return;
      }
      try {
        const staff = req.staffMember!;
        const updated = repo.updateApplication(
          { uid: staff.uid, email: staff.email, role: staff.role },
          String(req.params.id),
          parsed.data
        );
        res.json(createSuccessResponse({ item: updated }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.delete(
    '/admin/applications/:id',
    createAuthMiddleware(sessionService, repo, 'applications:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      try {
        const staff = req.staffMember!;
        repo.deleteApplication(
          { uid: staff.uid, email: staff.email, role: staff.role },
          String(req.params.id)
        );
        res.json(createSuccessResponse({ deleted: true }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  // 11. Media, Staff, Audit, Settings
  router.get(
    '/admin/media',
    createAuthMiddleware(sessionService, repo, 'media:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      res.json(createSuccessResponse({ items: repo.listMedia() }, req.requestId!));
    }
  );

  router.patch(
    '/admin/media/:id',
    createAuthMiddleware(sessionService, repo, 'media:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      const parsed = MediaUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json(createErrorResponse('VALIDATION_ERROR', 'Invalid media update.', req.requestId!));
        return;
      }
      try {
        const staff = req.staffMember!;
        const updated = repo.updateMedia(
          { uid: staff.uid, email: staff.email, role: staff.role },
          String(req.params.id),
          parsed.data
        );
        res.json(createSuccessResponse({ item: updated }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.get(
    '/admin/users',
    createAuthMiddleware(sessionService, repo, 'staff:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      res.json(createSuccessResponse({ items: repo.listStaff() }, req.requestId!));
    }
  );

  router.post(
    '/admin/users',
    createAuthMiddleware(sessionService, repo, 'staff:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      const parsed = StaffCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json(
            createErrorResponse(
              'VALIDATION_ERROR',
              parsed.error.issues[0]?.message || 'Invalid staff input.',
              req.requestId!
            )
          );
        return;
      }
      try {
        const staff = req.staffMember!;
        const created = repo.createStaffMember(
          { uid: staff.uid, email: staff.email, role: staff.role },
          parsed.data
        );
        res.status(201).json(createSuccessResponse({ item: created }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.patch(
    '/admin/users/:id',
    createAuthMiddleware(sessionService, repo, 'staff:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      const parsed = StaffUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json(createErrorResponse('VALIDATION_ERROR', 'Invalid staff update.', req.requestId!));
        return;
      }
      try {
        const staff = req.staffMember!;
        const updated = repo.updateStaffMember(
          { uid: staff.uid, email: staff.email, role: staff.role },
          String(req.params.id),
          parsed.data
        );
        res.json(createSuccessResponse({ item: updated }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  router.get(
    '/admin/audit',
    createAuthMiddleware(sessionService, repo, 'audit:read'),
    (req: AuthenticatedRequest, res: Response) => {
      res.json(createSuccessResponse({ items: repo.listAuditLogs(100) }, req.requestId!));
    }
  );

  router.get(
    '/admin/settings',
    createAuthMiddleware(sessionService, repo, 'settings:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      res.json(createSuccessResponse({ settings: repo.getSettings() }, req.requestId!));
    }
  );

  router.patch(
    '/admin/settings',
    createAuthMiddleware(sessionService, repo, 'settings:manage'),
    (req: AuthenticatedRequest, res: Response) => {
      const parsed = SettingsUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json(createErrorResponse('VALIDATION_ERROR', 'Invalid settings update.', req.requestId!));
        return;
      }
      const staff = req.staffMember!;
      const updated = repo.updateSettings(
        { uid: staff.uid, email: staff.email, role: staff.role },
        parsed.data
      );
      res.json(createSuccessResponse({ settings: updated }, req.requestId!));
    }
  );

  router.post(
    '/admin/cache/retry',
    createAuthMiddleware(sessionService, repo, 'settings:manage'),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const staff = req.staffMember!;
        const settings = await repo.retryCacheInvalidation({
          uid: staff.uid,
          email: staff.email,
          role: staff.role,
        });
        res.json(createSuccessResponse({ settings }, req.requestId!));
      } catch (err) {
        const safe = sanitizeServerError(err);
        res.status(safe.status).json(createErrorResponse(safe.code, safe.message, req.requestId!));
      }
    }
  );

  // Unknown API route returns JSON 404
  router.use((req: AuthenticatedRequest, res: Response) => {
    res
      .status(404)
      .json(createErrorResponse('API_ROUTE_NOT_FOUND', 'API endpoint not found.', req.requestId || 'none'));
  });

  // Ensure DomainError import is referenced cleanly
  void DomainError;

  return router;
}
