import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Building2, ExternalLink, Handshake, Info, Mail, MapPin, Phone } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import {
  Accordion,
  Alert,
  Breadcrumbs,
  Card,
  Container,
  LinkButton,
  Section,
} from '../../components/ui/Primitives';
import { EnquiryForm } from '../../features/forms/EnquiryForm';

const PARTNERSHIP_FAQS = [
  {
    id: 'faq-entities',
    question: 'Does Stemfield Eduventures handle admissions for Stemfield International School?',
    answer:
      'No. School-specific admissions, parent enquiries, and campus operations are managed directly by the respective schools (stemfield.com for Vijay Nagar and baldeobagh.stemfield.com for Baldeobagh). Stemfield Eduventures Private Limited serves as the corporate educational venture identity.',
  },
  {
    id: 'faq-pricing',
    question: 'Are standard package prices or commercial fee schedules published online?',
    answer:
      'No commercial pricing schedules have been authorized or published. Institutional collaborations are scoped individually following formal discovery and company-approved governance review.',
  },
  {
    id: 'faq-demo',
    question: 'How does the partnership form work during preview mode?',
    answer:
      'Until company legal sign-off sets LIVE_FORMS_ENABLED=true, live personal-data collection remains disabled. You can switch to Synthetic Demonstration Mode with fictional test data to inspect form validation and reference receipt generation.',
  },
  {
    id: 'faq-scope',
    question: 'What collaboration themes can institutions enquire about?',
    answer:
      'Themes documented from ecosystem research include K–12 Robotics & AI Skill Laboratories, Aerospace/Drone/Rocketry labs, Electronics & Coding studios, educator capacity sessions, and athletic/communication co-curricular design.',
  },
];

export function PartnershipsPage() {
  const [searchParams] = useSearchParams();
  const prefilledSolution = searchParams.get('solution') || '';

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[{ label: 'Home', href: '/' }, { label: 'Partnerships' }]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">
            Institutional Collaborations
          </p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-3xl">
            Partnering with Schools, Academies &amp; Educational Leaders
          </h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">
            Structured pathways for STEM laboratory architecture, curriculum alignment,
            and faculty capability development.
          </p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="type-kicker text-[var(--sf-green)]">Collaboration Workflow</p>
              <h2 className="type-section text-[var(--fg-primary)]">
                Four clear steps from initial discovery to implementation.
              </h2>
            </div>

            <div className="space-y-4">
              {[
                {
                  step: '01',
                  title: 'Institutional Discovery',
                  body: 'Clarifying student age cohorts, existing campus space, and academic priorities.',
                },
                {
                  step: '02',
                  title: 'Pedagogical & Lab Scoping',
                  body: 'Mapping safety requirements, curriculum alignment, and hands-on tooling domains.',
                },
                {
                  step: '03',
                  title: 'Governance & Authorization',
                  body: 'Formal proposal review by authorized representatives of Stemfield Eduventures.',
                },
                {
                  step: '04',
                  title: 'Educator Onboarding & Support',
                  body: 'Structured orientation so faculty can sustain inquiry-led classroom delivery.',
                },
              ].map((item) => (
                <Card key={item.step} className="p-5">
                  <p className="text-xs font-semibold text-[var(--sf-green)] tabular-nums">
                    Step {item.step}
                  </p>
                  <h3 className="text-base font-semibold text-[var(--fg-primary)] mt-1">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--fg-secondary)] mt-1 leading-relaxed">
                    {item.body}
                  </p>
                </Card>
              ))}
            </div>

            <div className="pt-4 space-y-4">
              <h3 className="type-card text-[var(--fg-primary)]">
                Frequently Asked Questions
              </h3>
              <Accordion items={PARTNERSHIP_FAQS} />
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card className="space-y-6">
              <div className="flex items-start gap-3 pb-4 border-b border-[var(--border-hairline)]">
                <Handshake className="w-5 h-5 text-[var(--sf-green)] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="type-card text-[var(--fg-primary)]">
                    Institutional Partnership Enquiry
                  </h2>
                  <p className="text-sm text-[var(--fg-secondary)] mt-1">
                    No login account is needed. Submit structured details to generate a
                    tracked reference number.
                  </p>
                </div>
              </div>
              <EnquiryForm
                defaultCategory="Institutional Partnership"
                defaultSolution={prefilledSolution}
              />
            </Card>
          </div>
        </Container>
      </Section>
    </>
  );
}

export function ContactPage() {
  const { snapshot } = useAppData();
  const entitiesWithContacts = snapshot.institutions.filter(
    (inst) =>
      inst.verifiedDetails &&
      (inst.verifiedDetails.address ||
        inst.verifiedDetails.phones?.length ||
        inst.verifiedDetails.email)
  );

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">Corporate Desk &amp; Ecosystem Contacts</p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-3xl">
            Contact &amp; Official Entity Disclosure
          </h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">
            Strict separation between Stemfield Eduventures Private Limited corporate records and
            verified external school/hub contact desks.
          </p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-6">
              <Alert variant="warning" title="Corporate Direct Channels Pending Sign-Off">
                <p>
                  Dedicated corporate email, direct telephone line, and street-level registered
                  office address for <strong>Stemfield Eduventures Private Limited</strong> await
                  statutory sign-off. School and Dubai hub channels below belong strictly to their
                  respective legal entities.
                </p>
              </Alert>

              <Card className="space-y-4">
                <div className="flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-[var(--sf-green)] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="type-card text-[var(--fg-primary)]">
                      Registered Corporate Entity Lead
                    </h2>
                    <p className="text-sm text-[var(--fg-secondary)] mt-1">
                      Stemfield Eduventures Private Limited
                    </p>
                    <p className="text-xs text-[var(--fg-muted)] mt-1 font-mono">
                      CIN Lead: U85211MP2025PTC077921
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-4 border-t border-[var(--border-hairline)]">
                  <MapPin className="w-5 h-5 text-[var(--sf-green)] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--fg-primary)]">
                      Reported Corporate Jurisdiction
                    </h3>
                    <p className="text-sm text-[var(--fg-secondary)] mt-0.5">
                      Jabalpur, Madhya Pradesh, India (subject to official MCA extract confirmation)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-4 border-t border-[var(--border-hairline)]">
                  <Info className="w-5 h-5 text-[var(--sf-green)] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--fg-primary)]">
                      Ecosystem Directory Routing
                    </h3>
                    <p className="text-sm text-[var(--fg-secondary)] mt-0.5">
                      Inspect complete legal attributions and public board/campus records in our
                      Ecosystem Directory.
                    </p>
                    <div className="mt-3">
                      <LinkButton to="/ecosystem" variant="secondary" size="sm">
                        Open Ecosystem Directory
                      </LinkButton>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-7">
              <Card className="space-y-6">
                <div>
                  <h2 className="type-card text-[var(--fg-primary)]">
                    General Corporate Enquiry
                  </h2>
                  <p className="text-sm text-[var(--fg-secondary)] mt-1">
                    Submit a structured corporate message with explicit consent and mode
                    transparency.
                  </p>
                </div>
                <EnquiryForm defaultCategory="General Corporate Enquiry" />
              </Card>
            </div>
          </div>

          <div className="pt-8 border-t border-[var(--border-hairline)] space-y-6">
            <div className="max-w-3xl space-y-2">
              <p className="type-kicker text-[var(--sf-green)]">
                Legally Distinct Associated Entity Desks
              </p>
              <h2 className="type-section text-[var(--fg-primary)]">
                Verified School &amp; Innovation Hub Contact Records
              </h2>
              <p className="text-sm text-[var(--fg-secondary)]">
                Published directly by the respective associated portals listed below. Shared
                Stemfield branding does not imply corporate parent-subsidiary ownership.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {entitiesWithContacts.map((inst) => (
                <Card key={inst.id} className="space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-[var(--sf-green)]">
                      {inst.legalEntity}
                    </p>
                    <h3 className="text-base font-bold text-[var(--fg-primary)]">{inst.name}</h3>
                    {inst.verifiedDetails?.address && (
                      <p className="text-xs text-[var(--fg-secondary)] flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[var(--sf-green)] mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{inst.verifiedDetails.address}</span>
                      </p>
                    )}
                    {inst.verifiedDetails?.phones && (
                      <p className="text-xs text-[var(--fg-primary)] flex items-start gap-2">
                        <Phone className="w-3.5 h-3.5 text-[var(--sf-green)] mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{inst.verifiedDetails.phones.join(' · ')}</span>
                      </p>
                    )}
                    {inst.verifiedDetails?.email && (
                      <p className="text-xs text-[var(--sf-green)] flex items-start gap-2">
                        <Mail className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                        <a href={`mailto:${inst.verifiedDetails.email}`} className="hover:underline break-all">
                          {inst.verifiedDetails.email}
                        </a>
                      </p>
                    )}
                  </div>
                  <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs">
                    <Link
                      to={`/ecosystem/${inst.slug}`}
                      className="font-semibold text-[var(--sf-green)] hover:underline"
                    >
                      Entity Profile
                    </Link>
                    {inst.externalUrl && (
                      <a
                        href={inst.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--fg-muted)] hover:text-[var(--fg-primary)] inline-flex items-center gap-1"
                      >
                        <span>Portal</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
