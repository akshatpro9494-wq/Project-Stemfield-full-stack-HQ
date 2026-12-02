import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { checkProductionConfiguration, validateServerEnv } from '../../src/schemas/env';
import { normalizeSlug } from '../../src/lib/slug';
import {
  createErrorResponse,
  createSuccessResponse,
  sanitizeHref,
  sanitizeServerError,
} from '../../src/lib/security';
import {
  canModifyStaffMember,
  canTransitionApplicationStatus,
  canTransitionEnquiryStatus,
  checkRevisionPrecondition,
  generateOpaqueReference,
  hasCapability,
  validatePublicationPreconditions,
} from '../../src/lib/workflows';
import { searchPublicContent } from '../../src/lib/search';
import {
  SEED_INSIGHTS,
  SEED_INSTITUTIONS,
  SEED_JOBS,
  SEED_MEDIA,
  SEED_PROJECTS,
  SEED_SOLUTIONS,
} from '../../src/content/seedData';
import { resolveRouteSeoAndStatus } from '../../src/App';

describe('Environment & Security Utilities', () => {
  it('enforces safe production configuration checks', () => {
    const prodMissing = validateServerEnv({
      APP_ENV: 'production',
      COMPANY_APPROVAL_MODE: 'preview_concept',
      LIVE_FORMS_ENABLED: 'true',
      BOT_PROTECTION_PROVIDER: 'none',
    });
    const res = checkProductionConfiguration(prodMissing);
    assert.equal(res.ready, false);
    assert.ok(res.errors.length >= 3);

    const prodReady = validateServerEnv({
      APP_ENV: 'production',
      APP_URL: 'https://stemfieldeduventures.example',
      COMPANY_APPROVAL_MODE: 'approved_production',
      LIVE_FORMS_ENABLED: 'true',
      BOT_PROTECTION_PROVIDER: 'turnstile',
      BOT_PROTECTION_SECRET: 'turnstile-secret-value',
      SESSION_SECRET: 'a-very-long-cryptographic-secret-value-at-least-32-chars',
      FIREBASE_PROJECT_ID: 'nimble-groove-w5v9p',
    });
    assert.equal(checkProductionConfiguration(prodReady).ready, true);
  });

  it('sanitizes dangerous hrefs and normalizes slugs', () => {
    assert.equal(sanitizeHref('javascript:alert(1)'), '#');
    assert.equal(sanitizeHref('data:text/html,<script>'), '#');
    assert.equal(sanitizeHref('https://stemfield.com/'), 'https://stemfield.com/');
    assert.equal(sanitizeHref('/ecosystem/vijay-nagar'), '/ecosystem/vijay-nagar');
    assert.equal(normalizeSlug('  Robotics & AI   Lab 2025! '), 'robotics-ai-lab-2025');
  });

  it('produces uniform envelopes and strips unsafe internal error details', () => {
    const ok = createSuccessResponse({ id: 1 }, 'req-1');
    assert.equal(ok.ok, true);
    assert.equal(ok.requestId, 'req-1');

    const err = createErrorResponse('BAD_INPUT', 'Validation failed', 'req-2');
    assert.equal(err.ok, false);
    assert.equal(err.error.code, 'BAD_INPUT');

    const sanitized = sanitizeServerError(new Error('INTERNAL_SQL_STACK: secret_key=xyz'));
    assert.equal(sanitized.status, 500);
    assert.equal(sanitized.code, 'INTERNAL_ERROR');
    assert.ok(!sanitized.message.includes('secret_key'));
  });
});

describe('Workflow State Machines & RBAC', () => {
  it('enforces valid enquiry and application transitions', () => {
    assert.equal(canTransitionEnquiryStatus('received', 'under_review'), true);
    assert.equal(canTransitionEnquiryStatus('archived', 'received'), false);
    assert.equal(canTransitionApplicationStatus('submitted', 'shortlisted'), true);
    assert.equal(canTransitionApplicationStatus('closed', 'submitted'), false);
  });

  it('enforces role capabilities between visitor, editor, and administrator', () => {
    assert.equal(hasCapability('visitor', 'draft:read'), false);
    assert.equal(hasCapability('editor', 'draft:write'), true);
    assert.equal(hasCapability('editor', 'content:publish'), false);
    assert.equal(hasCapability('editor', 'enquiries:manage'), false);
    assert.equal(hasCapability('administrator', 'content:publish'), true);
    assert.equal(hasCapability('administrator', 'staff:manage'), true);
  });

  it('validates revision conflicts and publication preconditions', () => {
    assert.equal(checkRevisionPrecondition(3, 3).ok, true);
    assert.equal(checkRevisionPrecondition(4, 3).ok, false);

    const previewValid = validatePublicationPreconditions(
      {
        title: 'Brief',
        summary: 'Summary text',
        slug: 'brief',
        approvalStatus: 'source_verified',
        provenanceIds: ['prov-1'],
      },
      'preview_concept'
    );
    assert.equal(previewValid.ok, true);

    const prodRejected = validatePublicationPreconditions(
      {
        title: 'Brief',
        summary: 'Summary text',
        slug: 'brief',
        approvalStatus: 'source_verified',
        provenanceIds: ['prov-1'],
      },
      'approved_production'
    );
    assert.equal(prodRejected.ok, false);

    const noProv = validatePublicationPreconditions(
      {
        title: 'Brief',
        summary: 'Summary text',
        slug: 'brief',
        approvalStatus: 'approved',
        provenanceIds: [],
      },
      'approved_production'
    );
    assert.equal(noProv.ok, false);
  });

  it('protects the last active administrator from demotion or deactivation', () => {
    const staff = [
      {
        uid: 'admin-1',
        email: 'admin@example.invalid',
        displayName: 'Admin One',
        role: 'administrator' as const,
        active: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
      {
        uid: 'ed-1',
        email: 'ed@example.invalid',
        displayName: 'Editor One',
        role: 'editor' as const,
        active: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ];
    assert.equal(canModifyStaffMember(staff, 'admin-1', 'editor', true).ok, false);
    assert.equal(canModifyStaffMember(staff, 'admin-1', 'administrator', false).ok, false);
    assert.equal(canModifyStaffMember(staff, 'ed-1', 'administrator', true).ok, true);
  });

  it('generates opaque reference codes', () => {
    const code = generateOpaqueReference('ENQ', 'abcdef123456');
    assert.match(code, /^STF-ENQ-[A-F0-9]{8}$/);
  });
});

describe('Public Search & SSR Route Resolution', () => {
  it('ranks relevant published STEM and institution records', () => {
    const results = searchPublicContent(
      {
        institutions: SEED_INSTITUTIONS,
        solutions: SEED_SOLUTIONS,
        projects: SEED_PROJECTS,
        insights: SEED_INSIGHTS,
        jobs: SEED_JOBS,
      },
      'aerospace',
      'all',
      10
    );
    assert.ok(results.length >= 2);
    assert.ok(results.some((r) => r.href.includes('aerospace')));
  });

  it('returns genuine 404 status and noindex for unknown routes and slugs', () => {
    const snapshot = {
      institutions: SEED_INSTITUTIONS,
      solutions: SEED_SOLUTIONS,
      projects: SEED_PROJECTS,
      insights: SEED_INSIGHTS,
      jobs: SEED_JOBS,
      publishedContent: [],
      media: SEED_MEDIA,
      settings: { companyApprovalMode: 'preview_concept' as const, liveFormsEnabled: false },
    };

    const okHome = resolveRouteSeoAndStatus('/', snapshot, 'http://localhost:3000');
    assert.equal(okHome.status, 200);

    const missingSlug = resolveRouteSeoAndStatus(
      '/ecosystem/non-existent-campus',
      snapshot,
      'http://localhost:3000'
    );
    assert.equal(missingSlug.status, 404);
    assert.equal(missingSlug.seo.noindex, true);

    const unknownPath = resolveRouteSeoAndStatus(
      '/unknown-corporate-route',
      snapshot,
      'http://localhost:3000'
    );
    assert.equal(unknownPath.status, 404);
    assert.equal(unknownPath.seo.noindex, true);

    const designSys = resolveRouteSeoAndStatus(
      '/dev/design-system',
      snapshot,
      'http://localhost:3000'
    );
    assert.equal(designSys.status, 200);
    assert.equal(designSys.seo.noindex, true);
  });
});
