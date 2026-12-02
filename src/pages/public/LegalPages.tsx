import React from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Breadcrumbs,
  Card,
  Container,
  Section,
} from '../../components/ui/Primitives';

export function PrivacyPage() {
  return (
    <>
      <section className="dark-surface bg-[var(--bg-dark)] text-[var(--fg-on-dark)] py-14 lg:py-16 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[{ label: 'Home', href: '/' }, { label: 'Privacy Notice' }]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">
            Provisional Policy Structure · Pending Official Legal Review
          </p>
          <h1 className="type-page text-[var(--fg-on-dark)]">Privacy Notice</h1>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="max-w-3xl space-y-6">
          <Alert variant="warning" title="Provisional Governance Notice">
            <p>
              This privacy structure is a proposed compliance framework prepared for
              review by authorized officers of Stemfield Eduventures Private Limited
              prior to enabling live personal-data collection.
            </p>
          </Alert>

          <Card className="space-y-5 text-[15px] text-[var(--fg-secondary)] leading-relaxed">
            <div className="space-y-2">
              <h2 className="type-card text-[var(--fg-primary)]">
                1. Corporate Data Fiduciary Scope
              </h2>
              <p>
                Upon formal approval, Stemfield Eduventures Private Limited will act as
                the corporate fiduciary for enquiries and structured career applications
                submitted through this domain, in alignment with India’s Digital
                Personal Data Protection Act, 2023 (DPDPA) principles.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="type-card text-[var(--fg-primary)]">
                2. Synthetic Demonstration Mode Isolation
              </h2>
              <p>
                While official live collection is disabled (`LIVE_FORMS_ENABLED=false`),
                the public partnership and career workflows allow testing exclusively via
                Synthetic Demonstration Mode using fictional sample entries. Do not
                submit sensitive personal information during demonstration previews.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="type-card text-[var(--fg-primary)]">
                3. Minimization, Retention &amp; Minor Protection
              </h2>
              <p>
                Forms do not permit arbitrary file attachments, government ID uploads, or
                unsolicited child data collection. Career application workflows require
                explicit confirmation that the applicant is 18 years of age or older.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="type-card text-[var(--fg-primary)]">
                4. Cookies &amp; Session Integrity
              </h2>
              <p>
                Public visitors do not require accounts or advertising tracking cookies.
                An `HttpOnly`, `SameSite=Lax` signed session cookie is issued strictly
                when authorized staff authenticate to the administrative portal.
              </p>
            </div>
          </Card>

          <p className="text-sm text-[var(--fg-muted)]">
            Related governance document:{' '}
            <Link to="/terms" className="underline text-[var(--sf-green)]">
              Provisional Terms of Use
            </Link>
            .
          </p>
        </Container>
      </Section>
    </>
  );
}

export function TermsPage() {
  return (
    <>
      <section className="dark-surface bg-[var(--bg-dark)] text-[var(--fg-on-dark)] py-14 lg:py-16 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[{ label: 'Home', href: '/' }, { label: 'Terms of Use' }]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">
            Provisional Policy Structure · Pending Official Legal Review
          </p>
          <h1 className="type-page text-[var(--fg-on-dark)]">Terms of Use</h1>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="max-w-3xl space-y-6">
          <Alert variant="warning" title="Provisional Governance Notice">
            <p>
              These terms outline provisional usage boundaries for this corporate
              concept platform and remain subject to formal company legal counsel review.
            </p>
          </Alert>

          <Card className="space-y-5 text-[15px] text-[var(--fg-secondary)] leading-relaxed">
            <div className="space-y-2">
              <h2 className="type-card text-[var(--fg-primary)]">
                1. Informational &amp; Concept Nature
              </h2>
              <p>
                Content labelled as a concept proposal, preview fixture, or illustrative
                learning concept is provided for architectural and editorial review and
                does not constitute a binding commercial offer, syllabus guarantee, or
                public pricing schedule.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="type-card text-[var(--fg-primary)]">
                2. Distinct Entity Boundaries
              </h2>
              <p>
                Associated schools and hubs linked from the Educational Ecosystem
                directory maintain independent portals and governance responsibilities.
                Please review each entity’s official website for institutional policies
                and admissions rules.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="type-card text-[var(--fg-primary)]">
                3. Authorized Administrative Access
              </h2>
              <p>
                Access to `/admin` endpoints is strictly limited to explicitly invited
                and verified staff members. Unauthorized automated scraping, credential
                probing, or mutation attempts are logged and rate-limited.
              </p>
            </div>
          </Card>

          <p className="text-sm text-[var(--fg-muted)]">
            Related governance document:{' '}
            <Link to="/privacy" className="underline text-[var(--sf-green)]">
              Provisional Privacy Notice
            </Link>
            .
          </p>
        </Container>
      </Section>
    </>
  );
}
