import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldAlert, UserPlus } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { apiRequest } from '../../lib/apiClient';
import type { AuditLogEntry, MediaAsset, SiteSettings, StaffMember } from '../../types/domain';
import {
  Alert,
  Button,
  Card,
  InputField,
  ResilientImage,
  SelectField,
  Skeleton,
  StatusIndicator,
} from '../../components/ui/Primitives';

export function AdminMediaPage() {
  const [assets, setAssets] = useState<MediaAsset[] | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await apiRequest<{ items: MediaAsset[] }>('/api/admin/media');
    if (res.ok) setAssets(res.data.items);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!assets) return <Skeleton className="h-48 w-full" />;

  const handleTogglePermission = async (asset: MediaAsset) => {
    const nextPerm = asset.usagePermission.includes('Authorized') ||
      asset.usagePermission.includes('Verified')
      ? 'Internal Concept Illustration Only'
      : 'Verified Approved Institutional Asset';
    const res = await apiRequest(`/api/admin/media/${asset.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ usagePermission: nextPerm }),
    });
    if (res.ok) {
      setFeedback(`Updated licensing label for "${asset.title}".`);
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-section">Media &amp; Provenance Registry</h1>
        <p className="text-sm text-[var(--fg-secondary)]">
          Inspect verified institutional photography, WebP dimensions, gallery category, branch
          tags, source URLs, and usage permissions ({assets.length} registered assets).
        </p>
      </div>
      {feedback && (
        <Alert variant="success" title="Media Metadata Updated">
          <p>{feedback}</p>
        </Alert>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {assets.map((m) => (
          <Card key={m.id} className="space-y-3">
            <ResilientImage
              src={m.path}
              webpSrc={m.webpPath}
              alt={m.altText}
              width={m.width}
              height={m.height}
              aspectClass="aspect-[16/10]"
            />
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">{m.title}</h2>
                {(m.institution || m.branchTag) && (
                  <p className="text-xs font-medium text-[var(--sf-green)]">
                    {m.institution || m.branchTag}
                  </p>
                )}
              </div>
              <StatusIndicator
                tone={m.isIllustrativeConcept ? 'warning' : 'success'}
                label={m.isIllustrativeConcept ? 'Illustrative Concept' : 'Verified Photo'}
              />
            </div>
            <p className="text-xs text-[var(--fg-secondary)]">{m.caption}</p>
            <div className="text-[11px] text-[var(--fg-muted)] space-y-0.5 bg-[var(--bg-surface-muted)] p-2.5 rounded">
              <p>
                Category: <strong>{m.galleryCategory ?? 'General'}</strong> · Branch:{' '}
                <strong>{m.branchTag ?? 'Ecosystem'}</strong>
              </p>
              <p>
                Format: {m.width ?? '?'}×{m.height ?? '?'} ·{' '}
                {m.optimizationStatus ?? 'Local Static Asset'}
              </p>
              <p>
                Attribution: {m.attribution} · Permission: {m.usagePermission}
              </p>
              {m.sourceUrl && (
                <p className="truncate font-mono">Source: {m.sourceUrl}</p>
              )}
            </div>
            <Button size="sm" variant="secondary" onClick={() => handleTogglePermission(m)}>
              Toggle Permission Tag
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const [staff, setStaff] = useState<StaffMember[] | null>(null);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'editor' | 'administrator'>('editor');
  const [feedback, setFeedback] = useState<{ variant: 'success' | 'danger'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await apiRequest<{ items: StaffMember[] }>('/api/admin/users');
    if (res.ok) setStaff(res.data.items);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await apiRequest('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({ email, displayName, role, active: true }),
    });
    if (!res.ok) {
      setFeedback({ variant: 'danger', text: res.error.message });
    } else {
      setEmail('');
      setDisplayName('');
      setFeedback({ variant: 'success', text: `Added ${role} invite for ${email}.` });
      await load();
    }
  };

  const handlePatch = async (
    member: StaffMember,
    patch: { role?: 'editor' | 'administrator'; active?: boolean }
  ) => {
    setFeedback(null);
    const res = await apiRequest(`/api/admin/users/${member.uid}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      setFeedback({ variant: 'danger', text: res.error.message });
    } else {
      setFeedback({ variant: 'success', text: `Updated staff account ${member.email}.` });
      await load();
    }
  };

  if (!staff) return <Skeleton className="h-48 w-full" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-section">Staff &amp; Role Management</h1>
        <p className="text-sm text-[var(--fg-secondary)]">
          Explicit invitation whitelist and server-enforced last-administrator
          protection.
        </p>
      </div>

      {feedback && (
        <Alert variant={feedback.variant} title="Staff Registry Update">
          <p>{feedback.text}</p>
        </Alert>
      )}

      <Card className="space-y-4">
        <h2 className="type-card">Invite Staff Member</h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <InputField id="st-email" type="email" label="Google Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <InputField id="st-name" label="Display Name" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          <SelectField
            id="st-role"
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as 'editor' | 'administrator')}
            options={[
              { value: 'editor', label: 'Editor' },
              { value: 'administrator', label: 'Administrator' },
            ]}
          />
          <Button type="submit">
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Add Staff</span>
          </Button>
        </form>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-hairline)] text-xs text-[var(--fg-muted)]">
            <tr>
              <th className="py-2 pr-4">Staff Member</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {staff.map((m) => (
              <tr key={m.uid}>
                <td className="py-3 pr-4 font-medium">{m.displayName}</td>
                <td className="py-3 pr-4 text-[var(--fg-secondary)]">{m.email}</td>
                <td className="py-3 pr-4 capitalize">{m.role}</td>
                <td className="py-3 pr-4">
                  <StatusIndicator tone={m.active ? 'success' : 'danger'} label={m.active ? 'ACTIVE' : 'INACTIVE'} />
                </td>
                <td className="py-3 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      handlePatch(m, {
                        role: m.role === 'administrator' ? 'editor' : 'administrator',
                      })
                    }
                  >
                    {m.role === 'administrator' ? 'Demote to Editor' : 'Promote to Admin'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handlePatch(m, { active: !m.active })}
                  >
                    {m.active ? 'Deactivate' : 'Activate'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLogEntry[] | null>(null);

  useEffect(() => {
    apiRequest<{ items: AuditLogEntry[] }>('/api/admin/audit').then((res) => {
      if (res.ok) setLogs(res.data.items);
    });
  }, []);

  if (!logs) return <Skeleton className="h-48 w-full" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-section">Governance Audit Log</h1>
        <p className="text-sm text-[var(--fg-secondary)]">
          Immutable-style activity log covering authentication, CMS mutations, enquiry
          triage, and staff updates.
        </p>
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border-hairline)] text-[var(--fg-muted)]">
            <tr>
              <th className="py-2 pr-4">Timestamp</th>
              <th className="py-2 pr-4">Action</th>
              <th className="py-2 pr-4">Actor</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="py-2.5 pr-4 font-mono text-[var(--fg-muted)] whitespace-nowrap">
                  {l.createdAt.slice(0, 19).replace('T', ' ')}
                </td>
                <td className="py-2.5 pr-4">
                  <StatusIndicator tone="neutral" label={l.action} />
                </td>
                <td className="py-2.5 pr-4">{l.actorEmail}</td>
                <td className="py-2.5 pr-4 capitalize">{l.actorRole}</td>
                <td className="py-2.5">{l.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export function AdminSettingsPage() {
  const { refreshPublicSnapshot } = useAppData();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await apiRequest<{ settings: SiteSettings }>('/api/admin/settings');
    if (res.ok) setSettings(res.data.settings);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!settings) return <Skeleton className="h-48 w-full" />;

  const update = async (patch: Partial<SiteSettings>) => {
    const res = await apiRequest<{ settings: SiteSettings }>('/api/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      setSettings(res.data.settings);
      setFeedback('Updated governance settings.');
      await refreshPublicSnapshot();
    }
  };

  const retryCache = async () => {
    const res = await apiRequest<{ settings: SiteSettings }>('/api/admin/cache/retry', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    if (res.ok) {
      setSettings(res.data.settings);
      setFeedback('Public snapshot cache invalidation completed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-section">Governance &amp; Release Settings</h1>
        <p className="text-sm text-[var(--fg-secondary)]">
          Control preview vs approved corporate publication mode, live submission gating,
          and cache invalidation recovery.
        </p>
      </div>

      {feedback && (
        <Alert variant="success" title="Settings Saved">
          <p>{feedback}</p>
        </Alert>
      )}

      <Card className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="text-base font-semibold">Company Approval Mode</h2>
            <p className="text-xs text-[var(--fg-secondary)]">
              Current mode: <code>{settings.companyApprovalMode}</code>. Switching to
              approved_production hides preview fixtures from public pages.
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() =>
              update({
                companyApprovalMode:
                  settings.companyApprovalMode === 'preview_concept'
                    ? 'approved_production'
                    : 'preview_concept',
              })
            }
          >
            Switch to{' '}
            {settings.companyApprovalMode === 'preview_concept'
              ? 'approved_production'
              : 'preview_concept'}
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="text-base font-semibold">Live Personal-Data Collection</h2>
            <p className="text-xs text-[var(--fg-secondary)]">
              Currently <strong>{settings.liveFormsEnabled ? 'ENABLED' : 'DISABLED'}</strong>.
              Keep disabled until company authorization &amp; privacy policies are signed off.
            </p>
          </div>
          <Button
            variant={settings.liveFormsEnabled ? 'danger' : 'primary'}
            onClick={() => update({ liveFormsEnabled: !settings.liveFormsEnabled })}
          >
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>{settings.liveFormsEnabled ? 'Disable Live Forms' : 'Enable Live Forms'}</span>
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">Public Cache Invalidation</h2>
            <p className="text-xs text-[var(--fg-secondary)]">
              Last invalidated: {settings.cacheLastInvalidatedAt} · Pending retry:{' '}
              {settings.cacheInvalidationPending ? 'Yes' : 'No'}
            </p>
          </div>
          <Button variant="secondary" onClick={retryCache}>
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Retry Cache Invalidation</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
