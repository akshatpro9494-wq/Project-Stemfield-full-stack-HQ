import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../lib/apiClient';
import type { InsightItem, InstitutionProfile, SolutionProfile } from '../../types/domain';
import { Card, LinkButton, Skeleton, StatusIndicator } from '../../components/ui/Primitives';

interface CatalogResponse {
  institutions: InstitutionProfile[];
  solutions: SolutionProfile[];
  insights: InsightItem[];
}

function useAdminCatalog() {
  const [data, setData] = useState<CatalogResponse | null>(null);
  useEffect(() => {
    apiRequest<CatalogResponse>('/api/admin/catalog').then((res) => {
      if (res.ok) setData(res.data);
    });
  }, []);
  return data;
}

export function AdminInstitutionsPage() {
  const data = useAdminCatalog();
  if (!data) return <Skeleton className="h-48 w-full" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="type-section">Ecosystem Institutions</h1>
          <p className="text-sm text-[var(--fg-secondary)]">
            Verified entity attribution directory and public portal links.
          </p>
        </div>
        <LinkButton to="/admin/content" size="sm">
          Open CMS Drafts
        </LinkButton>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.institutions.map((inst) => (
          <Card key={inst.id} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[var(--fg-muted)]">{inst.category}</span>
              <StatusIndicator tone="success" label={inst.approvalStatus.toUpperCase()} />
            </div>
            <h2 className="type-card">{inst.name}</h2>
            <p className="text-xs text-[var(--fg-secondary)]">{inst.legalEntity}</p>
            <Link to={`/ecosystem/${inst.slug}`} className="text-xs font-semibold text-[var(--sf-green)] hover:underline">
              View Public Profile
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminSolutionsPage() {
  const data = useAdminCatalog();
  if (!data) return <Skeleton className="h-48 w-full" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="type-section">Educational Solutions Registry</h1>
          <p className="text-sm text-[var(--fg-secondary)]">
            Source-backed STEM laboratory, curriculum, and partnership domains.
          </p>
        </div>
        <LinkButton to="/admin/content" size="sm">
          Edit in Content CMS
        </LinkButton>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.solutions.map((sol) => (
          <Card key={sol.id} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[var(--fg-muted)]">{sol.category}</span>
              <StatusIndicator tone="success" label={sol.status.toUpperCase()} />
            </div>
            <h2 className="type-card">{sol.title}</h2>
            <p className="text-xs text-[var(--fg-secondary)]">{sol.summary}</p>
            <Link to={`/solutions/${sol.slug}`} className="text-xs font-semibold text-[var(--sf-green)] hover:underline">
              View Public Page
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminArticlesPage() {
  const data = useAdminCatalog();
  if (!data) return <Skeleton className="h-48 w-full" />;
  const articles = data.insights.filter((i) => i.kind !== 'event');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="type-section">Articles &amp; Announcements</h1>
          <p className="text-sm text-[var(--fg-secondary)]">
            Editorial entries currently present in the published repository.
          </p>
        </div>
        <LinkButton to="/admin/content" size="sm">
          Author New Article
        </LinkButton>
      </div>
      <div className="space-y-3">
        {articles.map((art) => (
          <Card key={art.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <StatusIndicator tone={art.isPreviewFixture ? 'warning' : 'success'} label={art.isPreviewFixture ? 'Preview Fixture' : 'Published'} />
                <span className="text-xs text-[var(--fg-muted)]">{art.publishedAt.slice(0, 10)}</span>
              </div>
              <h2 className="text-base font-semibold">{art.title}</h2>
            </div>
            <Link to={`/insights/${art.slug}`} className="text-xs font-semibold text-[var(--sf-green)] hover:underline">
              Inspect Public Entry
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminEventsPage() {
  const data = useAdminCatalog();
  if (!data) return <Skeleton className="h-48 w-full" />;
  const events = data.insights.filter((i) => i.kind === 'event');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="type-section">Events &amp; Institutional Forums</h1>
          <p className="text-sm text-[var(--fg-secondary)]">
            Scheduled workshops, symposia, and preview demonstration events.
          </p>
        </div>
        <LinkButton to="/admin/content" size="sm">
          Manage in Content CMS
        </LinkButton>
      </div>
      <div className="space-y-3">
        {events.map((ev) => (
          <Card key={ev.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <StatusIndicator tone="info" label={(ev.eventState || 'upcoming').toUpperCase()} />
                <span className="text-xs text-[var(--fg-muted)]">{ev.eventDate} · {ev.eventVenue}</span>
              </div>
              <h2 className="text-base font-semibold">{ev.title}</h2>
            </div>
            <Link to={`/insights/${ev.slug}`} className="text-xs font-semibold text-[var(--sf-green)] hover:underline">
              Open Event Brief
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
