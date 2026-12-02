import React, { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, ExternalLink, Mail, MapPin, Phone, Search } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { PROVENANCE_MANIFEST } from '../../content/provenance';
import { InstitutionLogo } from '../../components/brand/Wordmark';
import { EcosystemNetwork3D } from '../../features/three/EcosystemNetwork3D';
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

function resolveInstitutionLogoVariant(
  slug: string
): 'school' | 'sports' | 'labs' | 'crest' {
  if (slug.includes('sports')) return 'sports';
  if (slug.includes('innovation')) return 'labs';
  if (slug.includes('school')) return 'school';
  return 'crest';
}

export function EcosystemPage() {
  const { snapshot } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || 'all';
  const query = searchParams.get('q') || '';

  const categories = useMemo(() => {
    const set = new Set(snapshot.institutions.map((i) => i.category));
    return ['all', ...Array.from(set)];
  }, [snapshot.institutions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return snapshot.institutions.filter((inst) => {
      const catMatch = category === 'all' || inst.category === category;
      const textMatch =
        !q ||
        inst.name.toLowerCase().includes(q) ||
        inst.summary.toLowerCase().includes(q) ||
        inst.focusAreas.some((f) => f.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [snapshot.institutions, category, query]);

  const updateFilter = (nextCat: string, nextQ: string) => {
    const params = new URLSearchParams();
    if (nextCat !== 'all') params.set('category', nextCat);
    if (nextQ.trim()) params.set('q', nextQ);
    setSearchParams(params, { replace: true });
  };

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs tone="dark" items={[{ label: 'Home', href: '/' }, { label: 'Ecosystem' }]} />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">Educational Ecosystem</p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-3xl">
            Institutions &amp; Associated Initiatives
          </h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">
            Explore the interactive constellation and verified institutional directory across CBSE
            schooling, sports, STEM innovation, and communication.
          </p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="space-y-10">
          <EcosystemNetwork3D institutions={snapshot.institutions} />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Ecosystem categories">
              {categories.map((cat) => {
                const active = cat === category;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateFilter(cat, query)}
                    className={`min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[var(--sf-green)] text-white'
                        : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]'
                    }`}
                  >
                    {cat === 'all' ? 'All Categories' : cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <label htmlFor="eco-search" className="sr-only">
                Filter ecosystem initiatives
              </label>
              <Search className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-3.5" aria-hidden="true" />
              <input
                id="eco-search"
                type="search"
                value={query}
                onChange={(e) => updateFilter(category, e.target.value)}
                placeholder="Filter directory..."
                className="min-h-[44px] w-full pl-10 pr-4 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No matching ecosystem initiatives"
              description="Try clearing your search term or switching back to all categories."
              action={
                <button
                  type="button"
                  onClick={() => updateFilter('all', '')}
                  className="min-h-[44px] px-5 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold cursor-pointer"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((inst) => {
                const photo = snapshot.media.find((m) => m.id === inst.mediaId);
                return (
                  <Card key={inst.id} className="flex flex-col justify-between gap-5 sf-card-lift">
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
                        <p className="text-xs font-semibold text-[var(--sf-green)]">
                          {inst.category} · {inst.locationLabel}
                        </p>
                        <h2 className="type-card text-[var(--fg-primary)]">{inst.name}</h2>
                        <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                          {inst.summary}
                        </p>
                        <p className="text-xs text-[var(--fg-muted)]">{inst.legalEntity}</p>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                      <Link
                        to={`/ecosystem/${inst.slug}`}
                        className="text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1"
                      >
                        <span>View Profile</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                      {inst.externalUrl && (
                        <a
                          href={inst.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[var(--fg-muted)] hover:text-[var(--fg-primary)] inline-flex items-center gap-1"
                        >
                          <span>Official Portal</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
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

export function EcosystemDetailPage() {
  const { slug } = useParams();
  const { snapshot } = useAppData();
  const inst = snapshot.institutions.find((i) => i.slug === slug);

  if (!inst) {
    return <NotFoundPage />;
  }

  const asset = snapshot.media.find((m) => m.id === inst.mediaId);
  const branchGallery = snapshot.media.filter(
    (m) =>
      m.id !== inst.mediaId &&
      ((inst.slug.includes('vijay-nagar') && m.branchTag === 'Vijay Nagar') ||
        (inst.slug.includes('baldeobagh') && m.branchTag === 'Baldeobagh') ||
        (inst.slug.includes('sports') && m.branchTag === 'Sports Academy') ||
        (inst.slug.includes('innovation') && m.branchTag === 'Innovation Hub'))
  );
  const provenanceItems = PROVENANCE_MANIFEST.filter((p) => inst.provenanceIds.includes(p.id));
  const relatedSolutions = snapshot.solutions.filter((s) =>
    s.associatedInitiatives.some((initName) =>
      initName.toLowerCase().includes(inst.name.split('—')[0].trim().toLowerCase())
    )
  );
  const logoVariant = resolveInstitutionLogoVariant(inst.slug);

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Ecosystem', href: '/ecosystem' },
              { label: inst.name },
            ]}
          />
          <div className="pt-1">
            <InstitutionLogo variant={logoVariant} surface="dark" />
          </div>
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">
            {inst.category} · {inst.locationLabel}
          </p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-4xl">{inst.name}</h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">{inst.summary}</p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-6">
            <Alert variant="info" title="Entity &amp; Admissions Attribution">
              <p>{inst.relationshipNote}</p>
            </Alert>

            <div className="space-y-3">
              <h2 className="type-section text-[var(--fg-primary)]">Overview</h2>
              <p className="text-[var(--fg-secondary)] leading-relaxed max-w-prose">
                {inst.overview}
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

            <div className="space-y-3">
              <h3 className="type-card text-[var(--fg-primary)]">Observed Focus Areas</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-[var(--fg-secondary)]">
                {inst.focusAreas.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
            </div>

            {inst.verifiedDetails?.highlights && inst.verifiedDetails.highlights.length > 0 && (
              <Card className="space-y-3">
                <h3 className="type-card text-[var(--fg-primary)]">
                  Verified Public Institutional Facts
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--fg-secondary)]">
                  {inst.verifiedDetails.highlights.map((hl) => (
                    <li key={hl}>{hl}</li>
                  ))}
                </ul>
                {inst.verifiedDetails.facultySummary && (
                  <p className="text-xs font-medium text-[var(--sf-green)] pt-2 border-t border-[var(--border-hairline)]">
                    {inst.verifiedDetails.facultySummary}
                  </p>
                )}
              </Card>
            )}

            {branchGallery.length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="type-card text-[var(--fg-primary)]">
                  Additional Verified Photographs
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {branchGallery.slice(0, 4).map((m) => (
                    <ResilientImage
                      key={m.id}
                      src={m.path}
                      webpSrc={m.webpPath}
                      alt={m.altText}
                      width={m.width}
                      height={m.height}
                      caption={m.title}
                      aspectClass="aspect-[16/10]"
                      zoomOnHover
                    />
                  ))}
                </div>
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
                      Source: {prov.sourceUrl} · Status: {prov.verificationStatus} · Verified:{' '}
                      {prov.verificationDate}
                    </p>
                  </div>
                ))}
              </Card>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            {inst.verifiedDetails &&
              (inst.verifiedDetails.address ||
                inst.verifiedDetails.phones?.length ||
                inst.verifiedDetails.email ||
                inst.verifiedDetails.affiliationCode) && (
                <Card className="space-y-4">
                  <h2 className="type-card text-[var(--fg-primary)]">
                    Published Institutional Details
                  </h2>
                  {inst.verifiedDetails.affiliationCode && (
                    <p className="text-xs font-mono font-semibold text-[var(--sf-green)]">
                      {inst.verifiedDetails.affiliationCode}
                    </p>
                  )}
                  {inst.verifiedDetails.address && (
                    <div className="flex items-start gap-2.5 text-sm text-[var(--fg-secondary)]">
                      <MapPin className="w-4 h-4 text-[var(--sf-green)] mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{inst.verifiedDetails.address}</span>
                    </div>
                  )}
                  {inst.verifiedDetails.phones && inst.verifiedDetails.phones.length > 0 && (
                    <div className="flex items-start gap-2.5 text-sm text-[var(--fg-secondary)]">
                      <Phone className="w-4 h-4 text-[var(--sf-green)] mt-0.5 shrink-0" aria-hidden="true" />
                      <div className="flex flex-wrap gap-x-2 gap-y-1">
                        {inst.verifiedDetails.phones.map((ph) => (
                          <a
                            key={ph}
                            href={`tel:${ph.replace(/[^+\d]/g, '')}`}
                            className="hover:underline text-[var(--fg-primary)] font-medium"
                          >
                            {ph}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  {inst.verifiedDetails.email && (
                    <div className="flex items-start gap-2.5 text-sm text-[var(--fg-secondary)]">
                      <Mail className="w-4 h-4 text-[var(--sf-green)] mt-0.5 shrink-0" aria-hidden="true" />
                      <a
                        href={`mailto:${inst.verifiedDetails.email}`}
                        className="hover:underline text-[var(--sf-green)] font-medium break-all"
                      >
                        {inst.verifiedDetails.email}
                      </a>
                    </div>
                  )}
                </Card>
              )}

            <Card className="space-y-4">
              <h2 className="type-card text-[var(--fg-primary)]">External &amp; Corporate Links</h2>
              <p className="text-sm text-[var(--fg-secondary)]">
                School-specific admissions and direct parent enquiries are handled exclusively on
                each institution’s dedicated web portal.
              </p>
              {inst.externalUrl && (
                <a
                  href={inst.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold px-4"
                >
                  <span>Visit {inst.sourceLabel.split(' ')[0]}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
              <LinkButton to="/partnerships" variant="secondary" className="w-full">
                Corporate Partnership Enquiry
              </LinkButton>
            </Card>

            {relatedSolutions.length > 0 && (
              <Card className="space-y-3">
                <h3 className="text-base font-semibold text-[var(--fg-primary)]">
                  Related Solution Themes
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
        </Container>
      </Section>
    </>
  );
}
