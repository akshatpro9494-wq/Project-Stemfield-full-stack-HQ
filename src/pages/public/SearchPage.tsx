import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { apiRequest } from '../../lib/apiClient';
import { searchPublicContent } from '../../lib/search';
import type { SearchResultItem } from '../../types/domain';
import {
  Breadcrumbs,
  Button,
  Card,
  Container,
  EmptyState,
  Section,
  StatusIndicator,
} from '../../components/ui/Primitives';

const SEARCH_CATEGORIES = [
  { value: 'all', label: 'All Published Records' },
  { value: 'institution', label: 'Ecosystem Institutions' },
  { value: 'solution', label: 'Educational Solutions' },
  { value: 'project', label: 'STEM Innovation' },
  { value: 'article', label: 'Articles & Events' },
  { value: 'job', label: 'Careers' },
];

export function SearchPage() {
  const { snapshot } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQ = searchParams.get('q') || '';
  const urlCat = searchParams.get('category') || 'all';

  const [inputQ, setInputQ] = useState(urlQ);
  const [results, setResults] = useState<SearchResultItem[]>(() =>
    searchPublicContent(
      {
        institutions: snapshot.institutions,
        solutions: snapshot.solutions,
        projects: snapshot.projects,
        insights: snapshot.insights,
        jobs: snapshot.jobs,
      },
      urlQ,
      urlCat,
      30
    )
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setInputQ(urlQ);
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (urlQ) params.set('q', urlQ);
    if (urlCat && urlCat !== 'all') params.set('category', urlCat);
    apiRequest<{ results: SearchResultItem[] }>(`/api/search?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        if (res.ok) {
          setResults(res.data.results);
        } else {
          setResults(
            searchPublicContent(
              {
                institutions: snapshot.institutions,
                solutions: snapshot.solutions,
                projects: snapshot.projects,
                insights: snapshot.insights,
                jobs: snapshot.jobs,
              },
              urlQ,
              urlCat,
              30
            )
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [urlQ, urlCat, snapshot]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (inputQ.trim()) next.set('q', inputQ.trim());
    if (urlCat !== 'all') next.set('category', urlCat);
    setSearchParams(next);
  };

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-16 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[{ label: 'Home', href: '/' }, { label: 'Search' }]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">Site Directory</p>
          <h1 className="type-page text-[var(--fg-on-dark)]">
            Search Published Resources
          </h1>
          <p className="text-[var(--fg-on-dark-muted)] max-w-2xl">
            Searches exclusively across published public institutions, solution
            frameworks, interactive STEM modules, insights, and open career fixtures.
          </p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="space-y-8">
          <Card>
            <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3" role="search">
              <div className="relative flex-1">
                <label htmlFor="global-search-input" className="sr-only">
                  Search query
                </label>
                <Search className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-3.5" aria-hidden="true" />
                <input
                  id="global-search-input"
                  type="search"
                  value={inputQ}
                  onChange={(e) => setInputQ(e.target.value)}
                  placeholder="Search robotics, aerospace, Jabalpur, STEM labs..."
                  className="min-h-[44px] w-full pl-10 pr-4 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm"
                />
              </div>

              <div>
                <label htmlFor="global-search-cat" className="sr-only">
                  Category filter
                </label>
                <select
                  id="global-search-cat"
                  value={urlCat}
                  onChange={(e) => {
                    const next = new URLSearchParams();
                    if (inputQ.trim()) next.set('q', inputQ.trim());
                    if (e.target.value !== 'all') next.set('category', e.target.value);
                    setSearchParams(next);
                  }}
                  className="min-h-[44px] w-full md:w-56 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  {SEARCH_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <Button type="submit">Search</Button>
            </form>
          </Card>

          <div className="flex items-center justify-between text-sm text-[var(--fg-muted)]" aria-live="polite">
            <span>
              {loading
                ? 'Searching published catalog...'
                : `${results.length} matching published ${results.length === 1 ? 'record' : 'records'}`}
            </span>
          </div>

          {results.length === 0 ? (
            <EmptyState
              title="No matching published records"
              description="Try a broader keyword such as STEM, robotics, aerospace, or explore our solutions catalog directly."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setInputQ('');
                    setSearchParams(new URLSearchParams());
                  }}
                >
                  Clear Search
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {results.map((item) => (
                <Card key={`${item.type}-${item.id}`} className="flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[var(--fg-muted)] capitalize">
                        {item.type} · {item.category}
                      </span>
                      {item.isPreviewFixture && (
                        <StatusIndicator tone="warning" label="Preview Fixture" />
                      )}
                    </div>
                    <h2 className="type-card text-[var(--fg-primary)]">{item.title}</h2>
                    <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                      {item.snippet}
                    </p>
                  </div>
                  <Link
                    to={item.href}
                    className="text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1 pt-2"
                  >
                    <span>Open Record</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
