import React, { useState } from 'react';
import { DISTINCT_LEGAL_ENTITIES } from '../../content/provenance';
import { useAppData } from '../../context/AppDataContext';
import { InstitutionLogo } from '../../components/brand/Wordmark';
import {
  Alert,
  Breadcrumbs,
  Card,
  Container,
  LinkButton,
  ResilientImage,
  Section,
  StatusIndicator,
} from '../../components/ui/Primitives';

const TIMELINE_MILESTONES = [
  {
    id: 'group-2009',
    year: '2009 (Verified Origin Lead)',
    entity: 'Stemfield Group of Education',
    title: 'Founding Under Mrs. Madhu Jaiswal',
    detail:
      'Public educational heritage records identify 2009 group origins under Founder & Chairperson Mrs. Madhu Jaiswal. Maintained transparently as broader group background distinct from 2025 corporate incorporation.',
  },
  {
    id: 'school-2010',
    year: '2010 (Verified School Record)',
    entity: 'Smt. Madhu Surendra Adarsh Shikshan Samiti',
    title: 'First Campus Establishment — Baldeobagh',
    detail:
      'Established in 2010 on a 3-acre campus in Baldeobagh, Cherital Ward, Jabalpur (CBSE Bhopal Region up to Class XII), serving 1,500+ students under an independent educational society.',
  },
  {
    id: 'modernization-2020',
    year: '2020–Present (Verified Expansion)',
    entity: 'Vijay Nagar Campus, Sports Academy & Innovation Hub',
    title: 'CBSE 1030708, Aerobay Robotics Lab & Dubai STEM Presence',
    detail:
      'School modernization and STEM initiatives accelerated from 2020 under Mr. Parv Jaiswal and Mrs. Supriya Jaiswal—encompassing Vijay Nagar (CBSE 1030708, 8,000 sq. mtr., 54 classrooms), Sports Academy (9 disciplines), and Innovation Hub (10 STEM programs + Business Bay Dubai entity).',
  },
  {
    id: 'corp-2025',
    year: 'July 2025 (Registry Lead)',
    entity: 'Stemfield Eduventures Private Limited',
    title: 'Corporate Incorporation Lead (CIN U85211MP2025PTC077921)',
    detail:
      'MCA registry records identify Stemfield Eduventures Private Limited in Jabalpur, Madhya Pradesh, India, with reported directors Parv Surendrakumar Jaiswal and Supriya Parv Jaiswal. Dedicated corporate contact channels await formal verification.',
  },
];

export function AboutPage() {
  const { snapshot } = useAppData();
  const [selectedMilestoneId, setSelectedMilestoneId] = useState(TIMELINE_MILESTONES[3].id);
  const activeMilestone =
    TIMELINE_MILESTONES.find((m) => m.id === selectedMilestoneId) ?? TIMELINE_MILESTONES[0];

  const aerialCampus = snapshot.media.find((m) => m.id === 'media-vijay-nagar-aerial');
  const parvPortrait = snapshot.media.find((m) => m.id === 'media-leadership-parv-jaiswal');
  const supriyaPortrait = snapshot.media.find((m) => m.id === 'media-leadership-supriya-jaiswal');

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-5">
          <Breadcrumbs
            tone="dark"
            items={[{ label: 'Home', href: '/' }, { label: 'About' }]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">Corporate Identity &amp; Governance</p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-3xl">
            Stemfield Eduventures Private Limited
          </h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl leading-relaxed">
            Transparently separating MCA registry leads, 2009–2020 educational ecosystem heritage,
            and distinct legal entities across Jabalpur and Business Bay, Dubai.
          </p>
        </Container>
      </section>

      {/* Proposed Vision vs Verified Fact */}
      <Section tone="ivory">
        <Container className="space-y-8">
          <Alert variant="info" title="Factual Attribution Policy">
            <p>
              Corporate positioning labeled <strong>Proposed</strong> represents strategic identity
              for Stemfield Eduventures Private Limited. Public MCA registry leads (CIN{' '}
              <span className="font-mono">U85211MP2025PTC077921</span>) are presented alongside
              verified school, society, and Dubai entity disclosures without implying unverified
              parent–subsidiary ownership.
            </p>
          </Alert>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <StatusIndicator tone="info" label="Proposed Corporate Mission" />
                <h2 className="type-card mt-3 text-[var(--fg-primary)]">
                  Advance structured STEM and experiential learning infrastructure.
                </h2>
                <p className="mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed">
                  Support schools, institutional leaders, and faculty through coherent laboratory
                  architecture, hands-on inquiry frameworks, and sustainable capability building.
                </p>
              </Card>
              <Card>
                <StatusIndicator tone="info" label="Proposed Corporate Vision" />
                <h2 className="type-card mt-3 text-[var(--fg-primary)]">
                  Education beyond boundaries.
                </h2>
                <p className="mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed">
                  Unite foundational CBSE academic rigor with applied robotics, aerospace curiosity,
                  athletic discipline, and articulate English communication.
                </p>
              </Card>
            </div>
            <div className="lg:col-span-5 space-y-4">
              <InstitutionLogo variant="group" surface="light" />
              {aerialCampus && (
                <ResilientImage
                  src={aerialCampus.path}
                  webpSrc={aerialCampus.webpPath}
                  alt={aerialCampus.altText}
                  width={aerialCampus.width}
                  height={aerialCampus.height}
                  caption={aerialCampus.caption}
                  aspectClass="aspect-[16/10]"
                />
              )}
            </div>
          </div>
        </Container>
      </Section>

      {/* Interactive Accessible Timeline */}
      <Section tone="white">
        <Container className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="type-kicker text-[var(--sf-green)]">Chronology &amp; Legal Distinction</p>
            <h2 className="type-section text-[var(--fg-primary)]">
              Distinguishing 2009 Group Origins from 2025 Corporate Incorporation
            </h2>
            <p className="text-[15px] text-[var(--fg-secondary)]">
              Select any milestone using mouse or keyboard to examine verified institutional context.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Organizational History Milestones"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          >
            {TIMELINE_MILESTONES.map((item) => {
              const selected = item.id === activeMilestone.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => setSelectedMilestoneId(item.id)}
                  className={`text-left p-4 rounded-[var(--radius-control)] border transition-colors min-h-[44px] cursor-pointer ${
                    selected
                      ? 'bg-[var(--sf-obsidian)] text-[var(--fg-on-dark)] border-[var(--sf-gold)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--fg-primary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <p className="text-xs font-semibold opacity-80">{item.year}</p>
                  <p className="mt-1 text-sm font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                    {item.title}
                  </p>
                </button>
              );
            })}
          </div>

          <Card tone="muted" className="max-w-4xl">
            <div role="tabpanel" aria-live="polite" className="space-y-2">
              <p className="text-xs font-semibold text-[var(--sf-green)]">
                {activeMilestone.year} · {activeMilestone.entity}
              </p>
              <h3 className="type-card text-[var(--fg-primary)]">{activeMilestone.title}</h3>
              <p className="text-[var(--fg-secondary)] leading-relaxed">{activeMilestone.detail}</p>
            </div>
          </Card>
        </Container>
      </Section>

      {/* Leadership Portraits & Verified Attribution */}
      <Section tone="ivory">
        <Container className="space-y-8">
          <div className="max-w-3xl space-y-2">
            <p className="type-kicker text-[var(--sf-green)]">Leadership &amp; Governance Records</p>
            <h2 className="type-section text-[var(--fg-primary)]">
              Verified Leadership Portraits &amp; Foundational Stewardship
            </h2>
            <p className="text-[15px] text-[var(--fg-secondary)]">
              Portraits below are sourced directly from official Stemfield Labs visionary
              publications and paired with MCA director leads. Founder/Chairperson{' '}
              <strong>Mrs. Madhu Jaiswal</strong> (2009 origins) and Vijay Nagar Principal{' '}
              <strong>Mrs. Manmeet Kohli</strong> are recognized strictly from official public
              records without substituting unverified portraits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {parvPortrait && (
              <Card className="p-5 space-y-4">
                <ResilientImage
                  src={parvPortrait.path}
                  webpSrc={parvPortrait.webpPath}
                  alt={parvPortrait.altText}
                  width={parvPortrait.width}
                  height={parvPortrait.height}
                  aspectClass="aspect-[4/4]"
                />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[var(--sf-green)]">
                    MCA Director Lead &amp; STEM Visionary
                  </p>
                  <h3 className="type-card text-[var(--fg-primary)]">
                    Mr. Parv Surendrakumar Jaiswal
                  </h3>
                  <p className="text-xs text-[var(--fg-secondary)] leading-relaxed">
                    Reported Director of Stemfield Eduventures Private Limited and driver of school
                    STEM modernization since 2020. Portrait attributed to{' '}
                    <span className="font-mono">stemfieldlabs.com</span>.
                  </p>
                </div>
              </Card>
            )}

            {supriyaPortrait && (
              <Card className="p-5 space-y-4">
                <ResilientImage
                  src={supriyaPortrait.path}
                  webpSrc={supriyaPortrait.webpPath}
                  alt={supriyaPortrait.altText}
                  width={supriyaPortrait.width}
                  height={supriyaPortrait.height}
                  aspectClass="aspect-[4/4]"
                />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[var(--sf-green)]">
                    MCA Director Lead &amp; STEM Visionary
                  </p>
                  <h3 className="type-card text-[var(--fg-primary)]">Mrs. Supriya Parv Jaiswal</h3>
                  <p className="text-xs text-[var(--fg-secondary)] leading-relaxed">
                    Reported Director of Stemfield Eduventures Private Limited and academic/STEM
                    modernization leader since 2020. Portrait attributed to{' '}
                    <span className="font-mono">stemfieldlabs.com</span>.
                  </p>
                </div>
              </Card>
            )}

            <Card tone="muted" className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <InstitutionLogo variant="crest" surface="light" />
                <p className="text-xs font-semibold text-[var(--sf-green)]">
                  Founding Heritage &amp; School Principals
                </p>
                <h3 className="type-card text-[var(--fg-primary)]">
                  Mrs. Madhu Jaiswal &amp; Academic Heads
                </h3>
                <p className="text-xs text-[var(--fg-secondary)] leading-relaxed">
                  <strong>Mrs. Madhu Jaiswal</strong> is recorded as Founder &amp; Chairperson of
                  Stemfield Group of Education (2009 origins).{' '}
                  <strong>Mrs. Manmeet Kohli</strong> serves as Principal at Stemfield
                  International School — Vijay Nagar (CBSE 1030708). Portraits are withheld where
                  direct official portrait approvals are not staged locally.
                </p>
              </div>
              <p className="text-[11px] font-mono text-[var(--fg-muted)]">
                Source: stemfield.com · stemfieldlabs.com · MCA Leads
              </p>
            </Card>
          </div>
        </Container>
      </Section>

      {/* Distinct Legal Entities Table */}
      <Section tone="white">
        <Container className="space-y-6">
          <div className="max-w-2xl space-y-2">
            <p className="type-kicker text-[var(--sf-green)]">Corporate Structure Integrity</p>
            <h2 className="type-section text-[var(--fg-primary)]">
              Legally Distinct Entities &amp; Registry Leads
            </h2>
            <p className="text-[15px] text-[var(--fg-secondary)]">
              Shared Stemfield branding across schools, societies, and international entities does
              not imply parent–subsidiary ownership without verified legal documentation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DISTINCT_LEGAL_ENTITIES.map((ent) => (
              <Card key={ent.name} className="space-y-2">
                <p className="text-xs text-[var(--fg-muted)]">{ent.classification}</p>
                <h3 className="type-card text-[var(--fg-primary)]">{ent.name}</h3>
                <p className="text-xs font-mono text-[var(--sf-green)]">{ent.identifier}</p>
                <p className="text-xs text-[var(--fg-muted)]">Jurisdiction: {ent.jurisdiction}</p>
                <p className="text-sm text-[var(--fg-secondary)] pt-1 leading-relaxed">{ent.note}</p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="sage">
        <Container className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="type-section text-[var(--fg-primary)]">Institutional Enquiries</h2>
            <p className="mt-1 text-[var(--fg-secondary)]">
              Explore ecosystem initiatives or initiate a formal partnership dialogue.
            </p>
          </div>
          <LinkButton to="/partnerships" size="lg">
            Partner with us
          </LinkButton>
        </Container>
      </Section>
    </>
  );
}
