import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { apiRequest } from '../../lib/apiClient';
import type { AuditLogEntry } from '../../types/domain';
import { Alert, Card, LinkButton, Skeleton, StatusIndicator } from '../../components/ui/Primitives';

interface OverviewMetrics {
  institutionsCount: number;
  solutionsCount: number;
  projectsCount: number;
  insightsCount: number;
  draftsCount: number;
  publishedCount: number;
  enquiriesCount: number;
  openVacanciesCount: number;
  applicationsCount: number;
  staffCount: number;
  recentAudit: AuditLogEntry[];
}

export function AdminDashboardPage() {
  const { authState, snapshot } = useAppData();
  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isAdmin = authState.staff?.role === 'administrator';

  useEffect(() => {
    apiRequest<OverviewMetrics>('/api/admin/overview').then((res) => {
      if (res.ok) setMetrics(res.data);
      else setError(res.error.message);
    });
  }, []);

  if (error) {
    return (
      <Alert variant="danger" title="Failed to Load Overview">
        <p>{error}</p>
      </Alert>
    );
  }

  if (!metrics) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const statCards = [
    { label: 'Ecosystem Institutions', value: metrics.institutionsCount, href: '/admin/institutions' },
    { label: 'Educational Solutions', value: metrics.solutionsCount, href: '/admin/solutions' },
    { label: 'CMS Draft Records', value: metrics.draftsCount, href: '/admin/content' },
    { label: 'Published CMS Records', value: metrics.publishedCount, href: '/admin/content' },
    ...(isAdmin
      ? [
          { label: 'Recorded Enquiries', value: metrics.enquiriesCount, href: '/admin/enquiries' },
          { label: 'Open Vacancies', value: metrics.openVacanciesCount, href: '/admin/careers' },
          { label: 'Applications', value: metrics.applicationsCount, href: '/admin/careers' },
          { label: 'Registered Staff', value: metrics.staffCount, href: '/admin/users' },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="type-section text-[var(--fg-primary)]">Corporate CMS Overview</h1>
          <p className="text-sm text-[var(--fg-secondary)]">
            Active governance mode:{' '}
            <strong className="font-mono">{snapshot.settings.companyApprovalMode}</strong> · Live
            forms:{' '}
            <strong>{snapshot.settings.liveFormsEnabled ? 'Enabled' : 'Disabled'}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LinkButton to="/admin/content" size="sm">
            Manage CMS Content
          </LinkButton>
          {isAdmin && (
            <LinkButton to="/admin/enquiries" variant="secondary" size="sm">
              Review Enquiries
            </LinkButton>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <Link key={s.label} to={s.href} className="block">
            <Card className="p-5 hover:border-[var(--sf-green)] transition-colors">
              <p className="text-2xl font-semibold tabular-nums text-[var(--fg-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
                {s.value}
              </p>
              <p className="text-xs text-[var(--fg-muted)] mt-1">{s.label}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="type-card text-[var(--fg-primary)]">Recent Audit Activity</h2>
          {isAdmin && (
            <Link to="/admin/audit" className="text-xs font-semibold text-[var(--sf-green)] hover:underline">
              Full Audit Log
            </Link>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-hairline)] text-[var(--fg-muted)]">
              <tr>
                <th className="py-2 pr-4">Timestamp</th>
                <th className="py-2 pr-4">Action</th>
                <th className="py-2 pr-4">Actor</th>
                <th className="py-2">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {metrics.recentAudit.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-2.5 pr-4 font-mono text-[var(--fg-muted)] whitespace-nowrap">
                    {entry.createdAt.slice(0, 19).replace('T', ' ')}
                  </td>
                  <td className="py-2.5 pr-4">
                    <StatusIndicator tone="neutral" label={entry.action} />
                  </td>
                  <td className="py-2.5 pr-4 text-[var(--fg-secondary)]">{entry.actorEmail}</td>
                  <td className="py-2.5 text-[var(--fg-primary)]">{entry.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
