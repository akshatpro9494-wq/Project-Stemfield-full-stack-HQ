import React, { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Cpu } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { PROVENANCE_MANIFEST } from '../../content/provenance';
import { InstitutionLogo } from '../../components/brand/Wordmark';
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
import { StemInteractiveModule } from '../../features/innovation/StemModules';
import { MediaGallery } from '../../features/innovation/MediaGallery';
import { NotFoundPage } from './NotFoundPage';

export function InnovationPage() {
  const { snapshot } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || 'all';

  const categories = useMemo(() => {
    const set = new Set(snapshot.projects.map((p) => p.category));
    return ['all', ...Array.from(set)];
  }, [snapshot.projects]);

  const filtered = useMemo(() => {
    return snapshot.projects.filter((p) => category === 'all' || p.category === category);
  }, [snapshot.projects, category]);

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[{ label: 'Home', href: '/' }, { label: 'Innovation' }]}
          />
          <div className="pt-1">
            <InstitutionLogo variant="labs" surface="dark" />
          </div>
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">
            STEM Innovation Showcase &amp; Verified Campus Archive
          </p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-3xl">
            Interactive 3D Engineering Modules &amp; Authentic Laboratory Media
          </h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">
            Keyboard-accessible 3D &amp; SVG demonstrations across robotics, aerodynamics, circuit
            logic, AI perception, and orbital mathematics—paired with our verified institutional
            photo archive.
          </p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="space-y-12">
          <Alert variant="info" title="Interactive 3D Models vs Verified Photography">
            <p>
              The five interactive 3D and SVG laboratory simulations are original conceptual
              learning demonstrations. All photographs in the media gallery below are verified
              institutional images attributed directly to official Stemfield portals.
            </p>
          </Alert>

          <div
            className="flex flex-wrap gap-2 pb-6 border-b border-[var(--border-hairline)]"
            role="group"
            aria-label="Innovation discipline filter"
          >
            {categories.map((cat) => {
              const active = cat === category;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    const next = new URLSearchParams();
                    if (cat !== 'all') next.set('category', cat);
                    setSearchParams(next, { replace: true });
                  }}
                  className={`min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[var(--sf-green)] text-white'
                      : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]'
                  }`}
                >
                  {cat === 'all' ? 'All Disciplines' : cat}
                </button>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No matching STEM modules"
              description="Reset the discipline filter to view all five interactive concept modules."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((proj, idx) => {
                const thumb = proj.galleryMediaIds
                  .map((id) => snapshot.media.find((m) => m.id === id))
                  .find((m): m is NonNullable<typeof m> => Boolean(m));
                return (
                  <Card key={proj.id} className="flex flex-col justify-between gap-5 sf-card-lift">
                    <div className="space-y-4">
                      {thumb && (
                        <ResilientImage
                          src={thumb.path}
                          webpSrc={thumb.webpPath}
                          alt={thumb.altText}
                          width={thumb.width}
                          height={thumb.height}
                          aspectClass="aspect-[16/10]"
                          zoomOnHover
                        />
                      )}
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-[var(--sf-green)] tabular-nums">
                          0{idx + 1}. {proj.category} · Interactive 3D &amp; SVG Lab
                        </p>
                        <h2 className="type-card text-[var(--fg-primary)]">{proj.title}</h2>
                        <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                          {proj.summary}
                        </p>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                      <Link
                        to={`/innovation/${proj.slug}`}
                        className="text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1"
                      >
                        <span>Launch Interactive Lab</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                      <Cpu className="w-4 h-4 text-[var(--fg-muted)]" aria-hidden="true" />
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          <div className="pt-10 border-t border-[var(--border-hairline)] space-y-6">
            <div className="space-y-2 max-w-3xl">
              <p className="type-kicker text-[var(--sf-green)]">
                Complete Campus &amp; Facility Media Gallery
              </p>
              <h2 className="type-section text-[var(--fg-primary)]">
                Verified School Campuses, Robotics Skill Labs, Sports &amp; Dubai Hub
              </h2>
              <p className="text-sm text-[var(--fg-secondary)]">
                Browse all {snapshot.media.length} authenticated photographs stored locally with
                WebP optimization, branch tags, and source attribution. Click any card to inspect
                full resolution and licensing metadata.
              </p>
            </div>
            <MediaGallery assets={snapshot.media} enableFilters columns={3} />
          </div>
        </Container>
      </Section>
    </>
  );
}

export function InnovationDetailPage() {
  const { slug } = useParams();
  const { snapshot } = useAppData();
  const project = snapshot.projects.find((p) => p.slug === slug);

  if (!project) {
    return <NotFoundPage />;
  }

  const galleryAssets = snapshot.media.filter((m) =>
    project.galleryMediaIds.includes(m.id)
  );
  const relatedSolutions = snapshot.solutions.filter((s) =>
    project.relatedSlugs.includes(s.slug)
  );
  const provenanceItems = PROVENANCE_MANIFEST.filter((p) =>
    project.provenanceIds.includes(p.id)
  );

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Innovation', href: '/innovation' },
              { label: project.title },
            ]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">
            {project.category} · Illustrative 3D Learning Module
          </p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-4xl">{project.title}</h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">{project.summary}</p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="space-y-10">
          {project.moduleKey && <StemInteractiveModule moduleKey={project.moduleKey} />}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-6">
              <div className="space-y-3">
                <h2 className="type-section text-[var(--fg-primary)]">
                  Technical &amp; Pedagogical Architecture
                </h2>
                <p className="text-[var(--fg-secondary)] leading-relaxed max-w-prose">
                  {project.technicalExplanation}
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="type-card text-[var(--fg-primary)]">Core Learning Outcomes</h3>
                <ul className="list-disc pl-5 space-y-2 text-[var(--fg-secondary)]">
                  {project.learningOutcomes.map((item) => (
                    <li key={item} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {galleryAssets.length > 0 && (
                <div className="space-y-4 pt-4">
                  <h3 className="type-card text-[var(--fg-primary)]">
                    Associated Verified Laboratory Photography
                  </h3>
                  <MediaGallery assets={galleryAssets} columns={2} />
                </div>
              )}

              {provenanceItems.length > 0 && (
                <Card tone="muted" className="space-y-3">
                  <h3 className="text-sm font-semibold text-[var(--fg-primary)]">
                    Source Provenance Manifest
                  </h3>
                  {provenanceItems.map((prov) => (
                    <div key={prov.id} className="text-xs text-[var(--fg-secondary)] space-y-1">
                      <p>{prov.claim}</p>
                      <p className="text-[var(--fg-muted)]">
                        Source: {prov.sourceUrl} · Status: {prov.verificationStatus}
                      </p>
                    </div>
                  ))}
                </Card>
              )}
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <Card className="space-y-4">
                <h2 className="type-card text-[var(--fg-primary)]">
                  Institutional Implementation
                </h2>
                <p className="text-sm text-[var(--fg-secondary)]">
                  Interested in structured lab design or educator training around this
                  discipline? Initiate an institutional enquiry.
                </p>
                <LinkButton to="/partnerships" className="w-full">
                  Discuss Institutional Deployment
                </LinkButton>
                <LinkButton to="/innovation" variant="secondary" className="w-full">
                  All Interactive Modules
                </LinkButton>
              </Card>

              {relatedSolutions.length > 0 && (
                <Card className="space-y-3">
                  <h3 className="text-base font-semibold text-[var(--fg-primary)]">
                    Related Solution Frameworks
                  </h3>
                  <ul className="space-y-2 text-sm">
                    {relatedSolutions.map((sol) => (
                      <li key={sol.id}>
                        <Link
                          to={`/solutions/${sol.slug}`}
                          className="text-[var(--sf-green)] hover:underline underline-offset-4"
                        >
                          {sol.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </aside>
          </div>
        </Container>
      </Section>
    </>
  );
}
