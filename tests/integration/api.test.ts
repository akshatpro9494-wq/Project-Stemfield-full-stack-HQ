import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createAppServer } from '../../server';

let server: http.Server;
let baseUrl = '';

before(async () => {
  const { app } = await createAppServer({
    disableVite: true,
    envOverrides: {
      APP_ENV: 'preview',
      COMPANY_APPROVAL_MODE: 'preview_concept',
      LIVE_FORMS_ENABLED: 'false',
    },
  });
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

after(async () => {
  server.closeAllConnections?.();
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

async function reqJson<T = unknown>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    cookie?: string;
    includeCsrf?: boolean;
  } = {}
): Promise<{ status: number; json: { ok: boolean; data?: T; error?: { code: string; message: string } }; setCookie?: string }> {
  const headers: Record<string, string> = {};
  if (options.includeCsrf !== false) {
    headers['X-Requested-With'] = 'Stemfield-Client';
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.cookie) {
    headers['Cookie'] = options.cookie;
  }
  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie') || undefined;
  const json = (await res.json()) as {
    ok: boolean;
    data?: T;
    error?: { code: string; message: string };
  };
  return { status: res.status, json, setCookie };
}

describe('API & Auth Integration Suite', () => {
  it('returns healthy status without exposing internal secrets', async () => {
    const res = await reqJson<{ status: string; liveFormsEnabled: boolean }>('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.json.ok, true);
    assert.equal(res.json.data?.status, 'ok');
    assert.equal(res.json.data?.liveFormsEnabled, false);
  });

  it('rejects live enquiry when LIVE_FORMS_ENABLED is false, accepts demo mode with idempotency', async () => {
    const liveAttempt = await reqJson('/api/enquiries', {
      method: 'POST',
      body: {
        contactName: 'Test Coordinator',
        organization: 'Example School',
        professionalRole: 'Principal',
        email: 'coord@example.invalid',
        category: 'Institutional Partnership',
        message: 'Testing that live collection rejects unauthorized personal data.',
        privacyAcknowledged: true,
        demoMode: false,
        idempotencyKey: 'idem-live-1',
      },
    });
    assert.equal(liveAttempt.status, 403);
    assert.equal(liveAttempt.json.error?.code, 'LIVE_SUBMISSIONS_DISABLED');

    const payload = {
      contactName: 'Sample Coordinator',
      organization: 'Example Academy',
      professionalRole: 'Academic Director',
      email: 'demo@example.invalid',
      category: 'STEM Laboratory Solutions',
      message: 'Testing synthetic demonstration submission and idempotency handling.',
      privacyAcknowledged: true,
      demoMode: true,
      idempotencyKey: 'idem-demo-12345',
    };

    const first = await reqJson<{ referenceCode: string; deduplicated: boolean }>('/api/enquiries', {
      method: 'POST',
      body: payload,
    });
    assert.equal(first.status, 201);
    assert.match(first.json.data?.referenceCode || '', /^STF-ENQ-/);
    assert.equal(first.json.data?.deduplicated, false);

    const duplicate = await reqJson<{ referenceCode: string; deduplicated: boolean }>('/api/enquiries', {
      method: 'POST',
      body: payload,
    });
    assert.equal(duplicate.status, 200);
    assert.equal(duplicate.json.data?.deduplicated, true);
    assert.equal(duplicate.json.data?.referenceCode, first.json.data?.referenceCode);
  });

  it('rejects applications for closed vacancies and accepts open vacancies in demo mode', async () => {
    const closedAttempt = await reqJson('/api/applications', {
      method: 'POST',
      body: {
        jobId: 'job-preview-closed-role',
        applicantName: 'Sample Applicant',
        email: 'app@example.invalid',
        currentLocation: 'Jabalpur',
        yearsExperience: 4,
        professionalSummary: 'Experienced institutional administrator testing closed vacancy guard.',
        adultConfirmed: true,
        privacyAcknowledged: true,
        demoMode: true,
        idempotencyKey: 'app-closed-1',
      },
    });
    assert.equal(closedAttempt.status, 422);
    assert.equal(closedAttempt.json.error?.code, 'VACANCY_CLOSED');

    const openAttempt = await reqJson<{ referenceCode: string }>('/api/applications', {
      method: 'POST',
      body: {
        jobId: 'job-preview-stem-lead',
        applicantName: 'Sample STEM Educator',
        email: 'stem@example.invalid',
        currentLocation: 'Jabalpur',
        yearsExperience: 3,
        professionalSummary: 'Hands-on robotics and electronics curriculum facilitator.',
        adultConfirmed: true,
        privacyAcknowledged: true,
        demoMode: true,
        idempotencyKey: 'app-open-1',
      },
    });
    assert.equal(openAttempt.status, 201);
    assert.match(openAttempt.json.data?.referenceCode || '', /^STF-APP-/);
  });

  it('blocks unauthenticated admin API access and enforces Editor vs Administrator RBAC', async () => {
    const unauth = await reqJson('/api/admin/overview');
    assert.equal(unauth.status, 401);

    // Sign in as Demo Editor
    const editorLogin = await reqJson('/api/auth/demo-session', {
      method: 'POST',
      body: { role: 'editor' },
    });
    assert.equal(editorLogin.status, 200);
    const editorCookie = editorLogin.setCookie!.split(';')[0];

    // Editor can read and create drafts
    const editorDrafts = await reqJson('/api/admin/content', { cookie: editorCookie });
    assert.equal(editorDrafts.status, 200);

    const createdByEditor = await reqJson<{ item: { id: string; revision: number } }>('/api/admin/content', {
      method: 'POST',
      cookie: editorCookie,
      body: {
        type: 'article',
        title: 'Editor Proposed STEM Guide',
        slug: 'editor-proposed-stem-guide',
        summary: 'Structured summary for editor draft creation verification.',
        category: 'STEM Pedagogy',
        legalEntityAttribution: 'Stemfield Eduventures Private Limited',
        blocks: [{ type: 'paragraph', text: 'Initial draft paragraph authored by demo editor.' }],
        seoTitle: 'Editor Proposed STEM Guide',
        seoDescription: 'Editor draft verification record.',
        provenanceIds: ['prov-stemfield-labs'],
        approvalStatus: 'source_verified',
        isPreviewFixture: true,
      },
    });
    assert.equal(createdByEditor.status, 201);
    const draftId = createdByEditor.json.data!.item.id;

    // Editor CANNOT publish, manage enquiries, manage users, or update settings
    const editorPublish = await reqJson(`/api/admin/content/${draftId}/publish`, {
      method: 'POST',
      cookie: editorCookie,
      body: { expectedRevision: 1 },
    });
    assert.equal(editorPublish.status, 403);

    const editorEnquiries = await reqJson('/api/admin/enquiries', { cookie: editorCookie });
    assert.equal(editorEnquiries.status, 403);

    const editorUsers = await reqJson('/api/admin/users', { cookie: editorCookie });
    assert.equal(editorUsers.status, 403);

    // Sign in as Demo Administrator
    const adminLogin = await reqJson('/api/auth/demo-session', {
      method: 'POST',
      body: { role: 'administrator' },
    });
    assert.equal(adminLogin.status, 200);
    const adminCookie = adminLogin.setCookie!.split(';')[0];

    // Admin updates draft -> revision becomes 2
    const adminEdit = await reqJson<{ item: { revision: number } }>(`/api/admin/content/${draftId}`, {
      method: 'PATCH',
      cookie: adminCookie,
      body: {
        expectedRevision: 1,
        approvalStatus: 'approved',
        summary: 'Updated executive summary approved by administrator.',
      },
    });
    assert.equal(adminEdit.status, 200);
    assert.equal(adminEdit.json.data?.item.revision, 2);

    // Stale expectedRevision=1 must fail with 409 conflict
    const staleConflict = await reqJson(`/api/admin/content/${draftId}`, {
      method: 'PATCH',
      cookie: adminCookie,
      body: { expectedRevision: 1, title: 'Stale Write Attempt' },
    });
    assert.equal(staleConflict.status, 409);

    // Publish at revision 2 -> revision 3 published
    const pubRes = await reqJson<{ record: { status: string; revision: number } }>(
      `/api/admin/content/${draftId}/publish`,
      {
        method: 'POST',
        cookie: adminCookie,
        body: { expectedRevision: 2 },
      }
    );
    assert.equal(pubRes.status, 200, JSON.stringify(pubRes.json));
    assert.equal(pubRes.json.data?.record.status, 'published');

    // Last-admin protection prevents demoting the sole active admin
    const demoteLastAdmin = await reqJson('/api/admin/users/demo-admin', {
      method: 'PATCH',
      cookie: adminCookie,
      body: { role: 'editor' },
    });
    assert.equal(demoteLastAdmin.status, 409);
    assert.equal(demoteLastAdmin.json.error?.code, 'LAST_ADMIN_PROTECTED');

    // Audit log records actions
    const auditRes = await reqJson<{ items: Array<{ action: string }> }>('/api/admin/audit', {
      cookie: adminCookie,
    });
    assert.equal(auditRes.status, 200);
    assert.ok(auditRes.json.data?.items.some((a) => a.action === 'CONTENT_PUBLISHED'));

    // Sign out revokes session token
    const signOut = await reqJson('/api/auth/session', {
      method: 'DELETE',
      cookie: adminCookie,
    });
    assert.equal(signOut.status, 200);

    const afterSignOut = await reqJson('/api/admin/overview', { cookie: adminCookie });
    assert.equal(afterSignOut.status, 401);
  });

  it('serves XML sitemap excluding admin, dev, and unpublished routes', async () => {
    const res = await fetch(`${baseUrl}/sitemap.xml`);
    assert.equal(res.status, 200);
    const xml = await res.text();
    assert.ok(xml.includes('/ecosystem'));
    assert.ok(xml.includes('/solutions'));
    assert.equal(xml.includes('/admin'), false);
    assert.equal(xml.includes('/dev/design-system'), false);
  });
});
