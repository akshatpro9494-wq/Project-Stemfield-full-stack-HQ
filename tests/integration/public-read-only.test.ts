import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../../server';

test('public concept refuses writes and exposes read-only snapshot', async () => {
  const { app } = await createAppServer({ disableVite: true, envOverrides: {
    APP_ENV: 'preview', COMPANY_APPROVAL_MODE: 'preview_concept',
    LIVE_FORMS_ENABLED: 'false', PUBLIC_DEMO_READ_ONLY: 'true',
  } });
  const server = app.listen(0, '127.0.0.1');
  try {
    await new Promise<void>((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
    const address = server.address();
    assert.ok(address && typeof address === 'object');
    const base = 'http://127.0.0.1:' + address.port;
    for (const path of ['/api/enquiries','/api/applications','/api/auth/session','/api/auth/demo-session','/api/auth/bootstrap-admin','/api/admin/content']) {
      const response = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      assert.equal(response.status, 403, path);
      const json = await response.json();
      assert.equal(json.ok, false);
      assert.equal(json.error.code, 'PUBLIC_DEMO_READ_ONLY');
      assert.ok(json.requestId);
    }
    const snapshot = await (await fetch(base + '/api/public/bootstrap')).json();
    assert.equal(snapshot.data.settings.publicDemoReadOnly, true);
    assert.equal(snapshot.data.settings.liveFormsEnabled, false);
    const session = await (await fetch(base + '/api/auth/session')).json();
    assert.equal(session.data.demoLoginAvailable, false);
    assert.equal(session.data.firstAdminProvisioningRequired, false);
    assert.equal((await fetch(base + '/api/admin/overview')).status, 401);
    assert.equal((await fetch(base + '/api/nonexistent')).status, 404);
  } finally {
    server.closeAllConnections?.();
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
