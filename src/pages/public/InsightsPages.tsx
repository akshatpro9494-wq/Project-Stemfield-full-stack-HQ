import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar, Check, MapPin, Search, Share2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { PROVENANCE_MANIFEST } from '../../content/provenance';
import {
  Alert,
  Breadcrumbs,
  Button,
  Card,
  Container,
  EmptyState,
  LinkButton,
  Section,
  StatusIndicator,
} from '../../components/ui/Primitives';
import { StructuredBlocksRenderer } from '../../components/ui/StructuredBlocksRenderer';
import { NotFoundPage } from './NotFoundPage';

export function InsightsPage() {
  const { snapshot } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const kind = searchParams.get('kind') || 'all';
  const query = searchParams.get('q') || '';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return snapshot.insights.filter((item) => {
      const kindMatch = kind === 'all' || item.kind === kind;
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return kindMatch && textMatch;
    });
  }, [snapshot.insights, kind, query]);

  const updateFilter = (nextKind: string, nextQ: string) => {
    const params = new URLSearchParams();
    if (nextKind !== 'all') params.set('kind', nextKind);
    if (nextQ.trim()) params.set('q', nextQ);
    setSearchParams(params, { replace: true });
  };

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[{ label: 'Home', href: '/' }, { label: 'Insights' }]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">
            Insights, Articles &amp; Events
          </p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-3xl">
            Publications &amp; Institutional Briefings
          </h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">
            Editorial briefings and structured announcements. Preview-mode fixtures are
            explicitly labelled and isolated from verified corporate releases.
          </p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Insight kind filter">
              {[
                { key: 'all', label: 'All Entries' },
                { key: 'article', label: 'Articles' },
                { key: 'event', label: 'Events' },
                { key: 'announcement', label: 'Announcements' },
              ].map((opt) => {
                const active = opt.key === kind;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateFilter(opt.key, query)}
                    className={`min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[var(--sf-green)] text-white'
                        : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <label htmlFor="insights-search" className="sr-only">
                Search insights and events
              </label>
              <Search className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-3.5" aria-hidden="true" />
              <input
                id="insights-search"
                type="search"
                value={query}
                onChange={(e) => updateFilter(kind, e.target.value)}
                placeholder="Search insights..."
                className="min-h-[44px] w-full pl-10 pr-4 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No published insights match your filter"
              description="Official articles and events appear here once approved and published. Try clearing filters or returning to the ecosystem overview."
              action={
                <Button variant="secondary" onClick={() => updateFilter('all', '')}>
                  Show All Entries
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item) => (
                <Card key={item.id} className="flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[var(--fg-muted)] capitalize">
                        {item.kind} · {item.publishedAt.slice(0, 10)}
                      </span>
                      {item.isPreviewFixture && (
                        <StatusIndicator tone="warning" label="Preview Fixture" />
                      )}
                    </div>
                    <h2 className="type-card text-[var(--fg-primary)]">{item.title}</h2>
                    <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                      {item.summary}
                    </p>
                    {item.kind === 'event' && item.eventDate && (
                      <p className="text-xs text-[var(--fg-muted)] flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {item.eventDate} · {item.eventState || 'upcoming'}
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="pt-4 border-t border-[var(--border-hairline)]">
                    <Link
                      to={`/insights/${item.slug}`}
                      className="text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1"
                    >
                      <span>Read Full Entry</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}

export function InsightDetailPage() {
  const { slug } = useParams();
  const { snapshot } = useAppData();
  const [copied, setCopied] = useState(false);

  const item = snapshot.insights.find((i) => i.slug === slug);
  if (!item) {
    return <NotFoundPage />;
  }

  const related = snapshot.insights.filter(
    (other) => other.slug !== item.slug && item.relatedSlugs.includes(other.slug)
  );
  const provenanceItems = PROVENANCE_MANIFEST.filter((p) =>
    item.provenanceIds.includes(p.id)
  );

  const handleCopyUrl = async () => {
    try {
      if (typeof window !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Insights', href: '/insights' },
              { label: item.title },
            ]}
          />
          <div className="flex flex-wrap items-center gap-3">
            <span className="type-kicker text-[var(--sf-gold-on-dark)]">
              {item.kind} · {item.category} · {item.publishedAt.slice(0, 10)}
            </span>
          </div>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-4xl">{item.title}</h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">
            {item.summary}
          </p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <article className="lg:col-span-8 space-y-6">
            {item.isPreviewFixture && (
              <Alert variant="warning" title="Preview Sample Fixture">
                <p>
                  This entry is a clearly labelled preview fixture included to verify
                  CMS editorial formatting and detail rendering. Official news releases
                  require formal company approval.
                </p>
              </Alert>
            )}

            {item.kind === 'event' && (
              <Card tone="muted" className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-[var(--sf-green)] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[var(--fg-muted)]">Schedule</p>
                    <p className="font-semibold text-[var(--fg-primary)]">
                      {item.eventDate || 'To be announced'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[var(--sf-green)] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[var(--fg-muted)]">Location / Format</p>
                    <p className="font-semibold text-[var(--fg-primary)]">
                      {item.eventVenue || 'Pending venue confirmation'}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-[var(--fg-muted)]">Event State</p>
                  <div className="mt-1">
                    <StatusIndicator
                      tone={
                        item.eventState === 'cancelled'
                          ? 'danger'
                          : item.eventState === 'past'
                            ? 'neutral'
                            : 'info'
                      }
                      label={(item.eventState || 'upcoming').toUpperCase()}
                    />
                  </div>
                </div>
              </Card>
            )}

            <StructuredBlocksRenderer blocks={item.blocks} mediaList={snapshot.media} />

            {provenanceItems.length > 0 && (
              <Card tone="muted" className="space-y-3 mt-8">
                <h2 className="text-sm font-semibold text-[var(--fg-primary)]">
                  Editorial Provenance
                </h2>
                {provenanceItems.map((prov) => (
                  <div key={prov.id} className="text-xs text-[var(--fg-secondary)]">
                    <p>{prov.claim}</p>
                    <p className="text-[var(--fg-muted)] mt-0.5">
                      Source: {prov.sourceUrl} · Verified: {prov.verificationDate}
                    </p>
                  </div>
                ))}
              </Card>
            )}
          </article>

          <aside className="lg:col-span-4 space-y-6">
            <Card className="space-y-4">
              <h2 className="type-card text-[var(--fg-primary)]">Share Entry</h2>
              <p className="text-sm text-[var(--fg-secondary)]">
                Copy the canonical link to share this briefing with institutional teams.
              </p>
              <Button variant="secondary" onClick={handleCopyUrl} className="w-full">
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[var(--status-success-fg)]" aria-hidden="true" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                    <span>Copy Reference Link</span>
                  </>
                )}
              </Button>
              <LinkButton to="/insights" variant="ghost" className="w-full">
                Back to All Insights
              </LinkButton>
            </Card>

            {related.length > 0 && (
              <Card className="space-y-3">
                <h3 className="text-base font-semibold text-[var(--fg-primary)]">
                  Related Insights
                </h3>
                <ul className="space-y-2 text-sm">
                  {related.map((r) => (
                    <li key={r.id}>
                      <Link
                        to={`/insights/${r.slug}`}
                        className="text-[var(--sf-green)] hover:underline underline-offset-4"
                      >
                        {r.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </aside>
        </Container>
      </Section>
    </>
  );
}
