import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Cpu, ExternalLink, Layers, Sparkles } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { InstitutionLogo } from '../../components/brand/Wordmark';
import {
  Card,
  Container,
  LinkButton,
  ResilientImage,
  Section,
  StatusIndicator,
} from '../../components/ui/Primitives';
import { Reveal } from '../../components/motion/Reveal';
import { HeroOrbitalSculpture } from '../../features/three/HeroSculptureCanvas';
import { EcosystemNetwork3D } from '../../features/three/EcosystemNetwork3D';
import { StemInteractiveModule } from '../../features/innovation/StemModules';
import { MediaGallery } from '../../features/innovation/MediaGallery';
import type { InteractiveModuleKey } from '../../types/domain';

const HOME_STEM_TABS: Array<{ key: InteractiveModuleKey; label: string }> = [
  { key: 'robotics-sensing-control', label: 'Robotics Arm' },
  { key: 'aerospace-lift-principles', label: 'Aerospace Wing' },
  { key: 'electronic-circuit-logic', label: 'DC Breadboard' },
  { key: 'ai-perception-pipeline', label: 'AI Pipeline' },
  { key: 'mathematical-orbital-geometry', label: 'Orbital Math' },
];

export function HomePage() {
  const { snapshot } = useAppData();
  const isPreview = snapshot.settings.companyApprovalMode !== 'approved_production';
  const [activeHomeModule, setActiveHomeModule] =
    useState<InteractiveModuleKey>('robotics-sensing-control');

  const heroFacade = snapshot.media.find((m) => m.id === 'media-vijay-nagar-facade');
  const aerialCampus = snapshot.media.find((m) => m.id === 'media-vijay-nagar-aerial');
  const labBanner = snapshot.media.find((m) => m.id === 'media-robotics-skill-lab-01');
  const parvPortrait = snapshot.media.find((m) => m.id === 'media-leadership-parv-jaiswal');
  const supriyaPortrait = snapshot.media.find((m) => m.id === 'media-leadership-supriya-jaiswal');

  const showcaseGallery = snapshot.media.filter((m) =>
    [
      'media-vijay-nagar-facade',
      'media-baldeobagh-campus',
      'media-robotics-skill-lab-01',
      'media-robotics-skill-lab-04',
      'media-computer-science-lab',
      'media-swimming-pool',
      'media-tennis-court',
      'media-labs-dubai-office',
    ].includes(m.id)
  );

  const topSolutions = snapshot.solutions.slice(0, 6);
  const topInsights = snapshot.insights.slice(0, 3);

  return (
    <>
      {/* 1. Living Emerald Editorial Hero + Authentic Architecture + 3D Orbital Sculpture */}
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] border-b border-[var(--border-on-dark)] overflow-hidden">
        <div className="sf-container py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="type-kicker text-[var(--sf-gold-on-dark)]">
                Stemfield Eduventures Private Limited · Fields of Possibility
              </p>
              <h1 className="type-hero text-[var(--fg-on-dark)] max-w-3xl">
                Education beyond boundaries.
              </h1>
              <p className="text-lg lg:text-xl text-[var(--fg-on-dark-muted)] max-w-2xl leading-relaxed">
                A proposed corporate digital headquarters uniting K–12 academic foundations,
                hands-on Robotics &amp; AI Skill Laboratories, athletic excellence, and global STEM
                collaboration across the Stemfield ecosystem.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <LinkButton to="/ecosystem" variant="dark" size="lg">
                  <span>Explore Ecosystem</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </LinkButton>
                <LinkButton to="/partnerships" variant="outline-dark" size="lg">
                  Partner with us
                </LinkButton>
              </div>

              <div className="pt-4 border-t border-[var(--border-on-dark)] flex flex-col sm:flex-row sm:items-center gap-4">
                {heroFacade && (
                  <Link
                    to="/ecosystem/stemfield-international-school-vijay-nagar"
                    className="group flex items-center gap-3.5 rounded-[var(--radius-control)] border border-[var(--border-on-dark)] bg-[#081A16]/85 p-2.5 hover:border-[#C5A66B] transition-colors max-w-md"
                  >
                    <img
                      src={heroFacade.path}
                      alt={heroFacade.altText}
                      width={96}
                      height={56}
                      className="w-24 h-14 object-cover rounded shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#D5B97B]">
                        Verified Campus Photography
                      </p>
                      <p className="text-xs text-[#FAF9F5] font-medium truncate">
                        Vijay Nagar Campus · CBSE 1030708
                      </p>
                    </div>
                  </Link>
                )}
                <p className="text-xs text-[var(--fg-on-dark-muted)] leading-relaxed max-w-xs">
                  CIN Lead: U85211MP2025PTC077921 · Jabalpur, MP.
                  {isPreview && ' Research-backed concept presentation awaiting company sign-off.'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 relative flex flex-col items-center">
              <div className="w-full rounded-[var(--radius-card)] border border-[var(--border-on-dark)] bg-[#071814] p-4 sm:p-5">
                <HeroOrbitalSculpture />
                <div className="mt-3 pt-3 border-t border-[var(--border-on-dark)] flex items-center justify-between gap-2 text-xs text-[var(--fg-on-dark-muted)]">
                  <span>Living Emerald Orbital Core</span>
                  <span className="text-[#D5B97B] font-semibold">Interactive 3D / SVG</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Institutional Introduction & Provenance */}
      <Section tone="ivory">
        <Container>
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-5 space-y-5">
                <InstitutionLogo variant="group" surface="light" />
                <p className="type-kicker text-[var(--sf-green)]">Proposed Organizational Vision</p>
                <h2 className="type-section text-[var(--fg-primary)]">
                  From 2009 school foundations to 2025 corporate venture alignment.
                </h2>
                <p className="text-[15px] text-[var(--fg-secondary)] leading-relaxed">
                  Stemfield’s educational legacy traces to 2009 under Founder/Chairperson{' '}
                  <strong>Mrs. Madhu Jaiswal</strong> and the 2010 establishment of its first school.
                  Since 2020, school modernization and STEM hub growth led by{' '}
                  <strong>Mr. Parv Jaiswal</strong> and <strong>Mrs. Supriya Jaiswal</strong> laid
                  the groundwork for <strong>Stemfield Eduventures Private Limited</strong>{' '}
                  (incorporated in Jabalpur, MP — maintained legally distinct from associated
                  schools and societies).
                </p>
                {aerialCampus && (
                  <ResilientImage
                    src={aerialCampus.path}
                    webpSrc={aerialCampus.webpPath}
                    alt={aerialCampus.altText}
                    width={aerialCampus.width}
                    height={aerialCampus.height}
                    caption={aerialCampus.caption}
                    aspectClass="aspect-[16/10]"
                    zoomOnHover
                  />
                )}
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Card className="sf-card-lift">
                  <Compass className="w-5 h-5 text-[var(--sf-green)] mb-3" aria-hidden="true" />
                  <h3 className="type-card text-[var(--fg-primary)]">Learning</h3>
                  <p className="mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed">
                    Structured CBSE academic discipline grounded in clear scientific reasoning,
                    board transparency, and articulate English communication.
                  </p>
                </Card>
                <Card className="sf-card-lift">
                  <Layers className="w-5 h-5 text-[var(--sf-green)] mb-3" aria-hidden="true" />
                  <h3 className="type-card text-[var(--fg-primary)]">Discovery</h3>
                  <p className="mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed">
                    Hands-on Robotics &amp; AI Skill Laboratories, drone engineering, electronics
                    breadboards, and astronomy exploration.
                  </p>
                </Card>
                <Card className="sf-card-lift">
                  <Cpu className="w-5 h-5 text-[var(--sf-green)] mb-3" aria-hidden="true" />
                  <h3 className="type-card text-[var(--fg-primary)]">Innovation</h3>
                  <p className="mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed">
                    Practical laboratory architecture and faculty workshops built from operational
                    K–12 deployment lessons across Jabalpur campuses.
                  </p>
                </Card>
                <Card className="sf-card-lift">
                  <Sparkles className="w-5 h-5 text-[var(--sf-green)] mb-3" aria-hidden="true" />
                  <h3 className="type-card text-[var(--fg-primary)]">Opportunity</h3>
                  <p className="mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed">
                    Institutional partnerships extending high-trust STEM labs, holistic sports
                    academies, and educator capacity nationwide.
                  </p>
                </Card>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 3. Interactive Ecosystem Explorer (3D Constellation + Authentic Institution Cards) */}
      <Section tone="white">
        <Container className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--border-hairline)]">
            <div className="space-y-3 max-w-2xl">
              <p className="type-kicker text-[var(--sf-green)]">Educational Ecosystem</p>
              <h2 className="type-section text-[var(--fg-primary)]">
                Explore the interconnected Stemfield institutions and corporate anchor.
              </h2>
              <p className="text-[15px] text-[var(--fg-secondary)]">
                Each associated school, society, sports academy, and international hub maintains
                transparent entity attribution distinct from Stemfield Eduventures Private Limited.
              </p>
            </div>
            <LinkButton to="/ecosystem" variant="secondary">
              Full Ecosystem Directory
            </LinkButton>
          </div>

          <EcosystemNetwork3D institutions={snapshot.institutions} />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {snapshot.institutions.map((inst) => {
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
                      <h3 className="type-card text-[var(--fg-primary)]">{inst.name}</h3>
                      <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                        {inst.summary}
                      </p>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
                    <Link
                      to={`/ecosystem/${inst.slug}`}
                      className="text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1"
                    >
                      <span>Profile &amp; Attribution</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                    {inst.externalUrl && (
                      <a
                        href={inst.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit external site for ${inst.name}`}
                        className="text-xs text-[var(--fg-muted)] hover:text-[var(--fg-primary)] inline-flex items-center gap-1"
                      >
                        <span>Portal</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* 4. Authentic Campus & Facility Photo Showcase */}
      <Section tone="ivory">
        <Container className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--border-hairline)]">
            <div className="space-y-2 max-w-2xl">
              <p className="type-kicker text-[var(--sf-green)]">Campus &amp; Facility Archive</p>
              <h2 className="type-section text-[var(--fg-primary)]">
                Authentic Jabalpur campuses, Robotics Skill Labs &amp; Dubai STEM hub.
              </h2>
              <p className="text-[15px] text-[var(--fg-secondary)]">
                Verified photographs captured directly from official Stemfield portals—filter by
                discipline or campus branch, or click Inspect to examine resolution and provenance.
              </p>
            </div>
            <LinkButton to="/innovation" variant="secondary">
              All 17 Verified Photos
            </LinkButton>
          </div>

          <MediaGallery assets={showcaseGallery} enableFilters columns={3} />
        </Container>
      </Section>

      {/* 5. Dark Innovation Showcase (3D Lab Switcher + Real Skill Lab Photography) */}
      <Section tone="dark">
        <Container className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <InstitutionLogo variant="labs" surface="dark" />
              <p className="type-kicker text-[var(--sf-gold-on-dark)]">
                Interactive 3D STEM Laboratories
              </p>
              <h2 className="type-section text-[var(--fg-on-dark)]">
                Hands-on physical systems paired with interactive 3D engineering models.
              </h2>
              <p className="text-[15px] text-[var(--fg-on-dark-muted)] max-w-2xl">
                Switch between all 5 keyboard-accessible conceptual labs below, or view the real
                Aerobay Robotics &amp; AI Skill Laboratory workbenches operating at Vijay Nagar.
              </p>
              <div className="flex flex-wrap gap-2 pt-1" role="tablist" aria-label="Select 3D STEM lab">
                {HOME_STEM_TABS.map((tab) => {
                  const active = tab.key === activeHomeModule;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveHomeModule(tab.key)}
                      className={`px-3.5 py-2 rounded-[var(--radius-control)] text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0D7452] border-[#C5A66B] text-white'
                          : 'bg-[#081A16] border-[var(--border-on-dark)] text-[#C6D6CE] hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {labBanner && (
              <div className="lg:col-span-5">
                <ResilientImage
                  src={labBanner.path}
                  webpSrc={labBanner.webpPath}
                  alt={labBanner.altText}
                  width={labBanner.width}
                  height={labBanner.height}
                  caption="Real Facility Photo: Aerobay Robotics & AI Composite Skill Lab (Vijay Nagar)"
                  aspectClass="aspect-[16/10]"
                />
              </div>
            )}
          </div>

          <StemInteractiveModule moduleKey={activeHomeModule} />

          <div className="flex justify-end">
            <LinkButton to={`/innovation/${activeHomeModule}`} variant="dark">
              <span>Inspect Technical Brief &amp; Full Documentation</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          </div>
        </Container>
      </Section>

      {/* 6. Educational Solutions Catalog */}
      <Section tone="white">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--border-hairline)]">
            <div className="space-y-2 max-w-2xl">
              <p className="type-kicker text-[var(--sf-green)]">B2B Partnership Pathways</p>
              <h2 className="type-section text-[var(--fg-primary)]">
                Source-backed technical and institutional capability domains.
              </h2>
              <p className="text-[15px] text-[var(--fg-secondary)]">
                Structured around real lab deployments and stemfieldlabs.com STEM programs without
                unverified fee schedules.
              </p>
            </div>
            <LinkButton to="/solutions" variant="secondary">
              Explore All 9 Solutions
            </LinkButton>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topSolutions.map((sol, idx) => {
              const photo = snapshot.media.find((m) => m.id === sol.mediaId);
              return (
                <Card key={sol.id} className="flex flex-col justify-between gap-4 sf-card-lift">
                  <div className="space-y-3">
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
                    <p className="text-xs font-semibold text-[var(--sf-green)] tabular-nums">
                      0{idx + 1}. {sol.category}
                    </p>
                    <h3 className="type-card text-[var(--fg-primary)]">{sol.title}</h3>
                    <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                      {sol.summary}
                    </p>
                  </div>
                  <Link
                    to={`/solutions/${sol.slug}`}
                    className="text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1 pt-2"
                  >
                    <span>Inspect Framework</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </Card>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* 7. Leadership Stewardship & Insights */}
      <Section tone="ivory">
        <Container className="space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-10 border-b border-[var(--border-hairline)]">
            <div className="lg:col-span-5 space-y-3">
              <p className="type-kicker text-[var(--sf-green)]">Leadership &amp; Governance</p>
              <h2 className="type-section text-[var(--fg-primary)]">
                Stewardship across schooling heritage and corporate STEM direction.
              </h2>
              <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                MCA registry leads identify <strong>Mr. Parv Jaiswal</strong> and{' '}
                <strong>Mrs. Supriya Jaiswal</strong> as directors of Stemfield Eduventures
                Private Limited and modernization leaders since 2020, building upon the 2009
                educational legacy founded by Chairperson <strong>Mrs. Madhu Jaiswal</strong>.
              </p>
              <LinkButton to="/about" variant="secondary" size="sm">
                Read Full Chronology &amp; Legal Entities
              </LinkButton>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {parvPortrait && (
                <Card className="p-4 space-y-3">
                  <ResilientImage
                    src={parvPortrait.path}
                    webpSrc={parvPortrait.webpPath}
                    alt={parvPortrait.altText}
                    width={parvPortrait.width}
                    height={parvPortrait.height}
                    aspectClass="aspect-[4/4]"
                  />
                  <div>
                    <h3 className="text-base font-bold text-[var(--fg-primary)]">Mr. Parv Jaiswal</h3>
                    <p className="text-xs text-[var(--sf-green)] font-semibold">
                      Director Lead (MCA) · Visionary (stemfieldlabs.com)
                    </p>
                  </div>
                </Card>
              )}
              {supriyaPortrait && (
                <Card className="p-4 space-y-3">
                  <ResilientImage
                    src={supriyaPortrait.path}
                    webpSrc={supriyaPortrait.webpPath}
                    alt={supriyaPortrait.altText}
                    width={supriyaPortrait.width}
                    height={supriyaPortrait.height}
                    aspectClass="aspect-[4/4]"
                  />
                  <div>
                    <h3 className="text-base font-bold text-[var(--fg-primary)]">Mrs. Supriya Jaiswal</h3>
                    <p className="text-xs text-[var(--sf-green)] font-semibold">
                      Director Lead (MCA) · Visionary (stemfieldlabs.com)
                    </p>
                  </div>
                </Card>
              )}
            </div>
          </div>

          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--border-hairline)]">
              <div className="space-y-2">
                <p className="type-kicker text-[var(--sf-green)]">Insights &amp; Briefings</p>
                <h2 className="type-section text-[var(--fg-primary)]">
                  Publications, forums, and governance updates.
                </h2>
              </div>
              <LinkButton to="/insights" variant="secondary">
                All Insights &amp; Events
              </LinkButton>
            </div>

            {topInsights.length === 0 ? (
              <div className="mt-8 rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8">
                <p className="font-semibold text-[var(--fg-primary)]">
                  No verified public announcements have been published yet.
                </p>
                <p className="mt-1 text-sm text-[var(--fg-secondary)]">
                  Official news and institutional events appear here only after corporate approval
                  and editorial publication.
                </p>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                {topInsights.map((item) => (
                  <Card key={item.id} tone="muted" className="flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-[var(--fg-muted)]">
                          {item.category} · {item.publishedAt.slice(0, 10)}
                        </span>
                        {item.isPreviewFixture && (
                          <StatusIndicator tone="warning" label="Preview Fixture" />
                        )}
                      </div>
                      <h3 className="type-card text-[var(--fg-primary)]">{item.title}</h3>
                      <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <Link
                      to={`/insights/${item.slug}`}
                      className="text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1"
                    >
                      <span>Read Brief</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </Container>
      </Section>

      {/* 8. Institutional Partnership Closing CTA */}
      <Section tone="sage">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <p className="type-kicker text-[var(--sf-green)]">Institutional Collaboration</p>
              <h2 className="type-section text-[var(--fg-primary)]">
                Planning a STEM laboratory, curriculum framework, or institutional partnership?
              </h2>
              <p className="text-[var(--fg-secondary)] max-w-2xl">
                Connect with Stemfield Eduventures through our structured partnership workflow. No
                account registration is required to explore solutions or initiate an enquiry.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <LinkButton to="/partnerships" size="lg">
                Start Partnership Enquiry
              </LinkButton>
              <LinkButton to="/about" variant="secondary" size="lg">
                Corporate Governance
              </LinkButton>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
