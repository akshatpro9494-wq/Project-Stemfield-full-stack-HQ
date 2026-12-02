import React, { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import {
  Alert,
  Breadcrumbs,
  Card,
  Container,
  EmptyState,
  LinkButton,
  ResilientImage,
  Section,
} from '../../components/ui/Primitives';
import { NotFoundPage } from './NotFoundPage';

export function SolutionsPage() {
  const { snapshot } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';

  const categories = useMemo(() => {
    const set = new Set(snapshot.solutions.map((s) => s.category));
    return ['all', ...Array.from(set)];
  }, [snapshot.solutions]);

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return snapshot.solutions;
    return snapshot.solutions.filter((s) => s.category === activeCategory);
  }, [snapshot.solutions, activeCategory]);

  const setCat = (cat: string) => {
    const params = new URLSearchParams();
    if (cat !== 'all') params.set('category', cat);
    setSearchParams(params, { replace: true });
  };

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs tone="dark" items={[{ label: 'Home', href: '/' }, { label: 'Solutions' }]} />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">Educational Solutions Catalog</p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-3xl">
            STEM, Curriculum &amp; Institutional Learning Frameworks
          </h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">
            Structured educational solution categories synthesized from Stemfield Innovation Hub
            and verified Jabalpur school laboratory practices. No unverified pricing or guaranteed
            outcome claims are made.
          </p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="space-y-8">
          <div className="flex flex-wrap gap-2 pb-6 border-b border-[var(--border-hairline)]" role="group" aria-label="Solution categories">
            {categories.map((cat) => {
              const active = cat === activeCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCat(cat)}
                  className={`min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[var(--sf-green)] text-white'
                      : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]'
                  }`}
                >
                  {cat === 'all' ? 'All Solutions' : cat}
                </button>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No solutions in this category"
              description="Select another category to view available educational solution frameworks."
              action={
                <button
                  type="button"
                  onClick={() => setCat('all')}
                  className="min-h-[44px] px-5 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold cursor-pointer"
                >
                  Show All Solutions
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((sol) => {
                const photo = snapshot.media.find((m) => m.id === sol.mediaId);
                return (
                  <Card key={sol.id} className="flex flex-col justify-between gap-5 sf-card-lift">
                    <div className="space-y-4">
                      {photo && (
                        <ResilientImage
                          src={photo.path}
                          webpSrc={photo.webpPath}
                          alt={photo.altText}
                          width={photo.width}
                          height={photo.height}
                          aspectClass="aspect-[16/10]"
                          zoomOnHover
                        />
                      )}
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-[var(--sf-green)]">{sol.category}</p>
                        <h2 className="type-card text-[var(--fg-primary)]">{sol.title}</h2>
                        <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                          {sol.summary}
                        </p>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between">
                      <Link
                        to={`/solutions/${sol.slug}`}
                        className="text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1"
                      >
                        <span>View Specification</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}

export function SolutionDetailPage() {
  const { slug } = useParams();
  const { snapshot } = useAppData();
  const sol = snapshot.solutions.find((s) => s.slug === slug);

  if (!sol) {
    return <NotFoundPage />;
  }

  const asset = snapshot.media.find((m) => m.id === sol.mediaId);
  const related = snapshot.solutions.filter((s) => sol.relatedSlugs.includes(s.slug));

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Solutions', href: '/solutions' },
              { label: sol.title },
            ]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">{sol.category}</p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-4xl">{sol.title}</h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">{sol.summary}</p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-8">
            <Alert variant="info" title="Commercial &amp; Provenance Note">
              <p>{sol.attributionNote}</p>
            </Alert>

            <div className="space-y-3">
              <h2 className="type-section text-[var(--fg-primary)]">Overview</h2>
              <p className="text-[var(--fg-secondary)] leading-relaxed max-w-prose">
                {sol.overview}
              </p>
            </div>

            {asset && (
              <ResilientImage
                src={asset.path}
                webpSrc={asset.webpPath}
                alt={asset.altText}
                width={asset.width}
                height={asset.height}
                caption={`${asset.title} — ${asset.caption}`}
                className="max-w-2xl"
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <h3 className="type-card text-[var(--fg-primary)]">Educational Objectives</h3>
                <ul className="mt-3 list-disc pl-5 space-y-2 text-sm text-[var(--fg-secondary)]">
                  {sol.educationalObjectives.map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              </Card>
              <Card>
                <h3 className="type-card text-[var(--fg-primary)]">Implementation Approaches</h3>
                <ul className="mt-3 list-disc pl-5 space-y-2 text-sm text-[var(--fg-secondary)]">
                  {sol.implementationApproaches.map((imp) => (
                    <li key={imp}>{imp}</li>
                  ))}
                </ul>
              </Card>
            </div>

            <Card tone="muted" className="space-y-3">
              <h3 className="type-card text-[var(--fg-primary)]">Intended Audiences &amp; Initiatives</h3>
              <p className="text-sm text-[var(--fg-secondary)]">
                <strong>Audiences:</strong> {sol.intendedAudiences.join(' · ')}
              </p>
              <p className="text-sm text-[var(--fg-secondary)]">
                <strong>Associated Initiatives:</strong> {sol.associatedInitiatives.join(' · ')}
              </p>
            </Card>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <Card className="space-y-4">
              <h2 className="type-card text-[var(--fg-primary)]">Institutional Enquiry</h2>
              <p className="text-sm text-[var(--fg-secondary)]">
                Discuss how this framework can be adapted to your school or organization.
              </p>
              <LinkButton
                to={`/partnerships?solution=${encodeURIComponent(sol.title)}`}
                className="w-full"
              >
                Enquire About {sol.category}
              </LinkButton>
            </Card>

            {related.length > 0 && (
              <Card className="space-y-3">
                <h3 className="text-base font-semibold text-[var(--fg-primary)]">Related Solutions</h3>
                <ul className="space-y-2 text-sm">
                  {related.map((rel) => (
                    <li key={rel.id}>
                      <Link
                        to={`/solutions/${rel.slug}`}
                        className="text-[var(--sf-green)] hover:underline underline-offset-4"
                      >
                        {rel.title}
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
