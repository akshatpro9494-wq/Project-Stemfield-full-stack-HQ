import React, { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Briefcase, MapPin } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import {
  Alert,
  Breadcrumbs,
  Card,
  Container,
  EmptyState,
  LinkButton,
  Section,
  StatusIndicator,
} from '../../components/ui/Primitives';
import { ApplicationForm } from '../../features/forms/ApplicationForm';
import { NotFoundPage } from './NotFoundPage';

export function CareersPage() {
  const { snapshot } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const department = searchParams.get('department') || 'all';
  const locationFilter = searchParams.get('location') || 'all';

  const departments = useMemo(() => {
    const set = new Set(snapshot.jobs.map((j) => j.department));
    return ['all', ...Array.from(set)];
  }, [snapshot.jobs]);

  const locations = useMemo(() => {
    const set = new Set(snapshot.jobs.map((j) => j.location));
    return ['all', ...Array.from(set)];
  }, [snapshot.jobs]);

  const filtered = useMemo(() => {
    return snapshot.jobs.filter((job) => {
      const deptMatch = department === 'all' || job.department === department;
      const locMatch = locationFilter === 'all' || job.location === locationFilter;
      return deptMatch && locMatch;
    });
  }, [snapshot.jobs, department, locationFilter]);

  const updateFilter = (nextDept: string, nextLoc: string) => {
    const params = new URLSearchParams();
    if (nextDept !== 'all') params.set('department', nextDept);
    if (nextLoc !== 'all') params.set('location', nextLoc);
    setSearchParams(params, { replace: true });
  };

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[{ label: 'Home', href: '/' }, { label: 'Careers' }]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">
            Academic &amp; Engineering Talent
          </p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-3xl">
            Careers at Stemfield Eduventures
          </h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">
            Structured career opportunities across STEM curriculum design, hands-on
            laboratory instruction, and institutional operations.
          </p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="space-y-8">
          <Alert variant="info" title="Preview Vacancy Fixtures &amp; Live Hiring Notice">
            <p>
              Roles marked as Preview Fixtures demonstrate structured vacancy and
              application validation workflows. Official recruitment postings require
              corporate authorization and published privacy sign-off.
            </p>
          </Alert>

          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Department filter">
              {departments.map((dept) => {
                const active = dept === department;
                return (
                  <button
                    key={dept}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateFilter(dept, locationFilter)}
                    className={`min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[var(--sf-green)] text-white'
                        : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]'
                    }`}
                  >
                    {dept === 'all' ? 'All Departments' : dept}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="career-loc" className="text-xs font-semibold text-[var(--fg-muted)]">
                Location:
              </label>
              <select
                id="career-loc"
                value={locationFilter}
                onChange={(e) => updateFilter(department, e.target.value)}
                className="min-h-[40px] rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === 'all' ? 'All Locations' : loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No matching vacancies"
              description="No open roles match your current department or location filters. You can still reach our general corporate desk."
              action={
                <LinkButton to="/contact" variant="secondary">
                  Contact Corporate Desk
                </LinkButton>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered.map((job) => (
                <Card key={job.id} className="flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-[var(--fg-muted)]">
                        {job.department} · {job.employmentType}
                      </span>
                      <div className="flex items-center gap-2">
                        {job.isPreviewFixture && (
                          <StatusIndicator tone="warning" label="Preview Fixture" />
                        )}
                        <StatusIndicator
                          tone={job.vacancyStatus === 'open' ? 'success' : 'neutral'}
                          label={job.vacancyStatus.toUpperCase()}
                        />
                      </div>
                    </div>
                    <h2 className="type-card text-[var(--fg-primary)]">{job.title}</h2>
                    <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                      {job.summary}
                    </p>
                    <p className="text-xs text-[var(--fg-muted)] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{job.location}</span>
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[var(--border-hairline)]">
                    <Link
                      to={`/careers/${job.slug}`}
                      className="text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1"
                    >
                      <span>View Role &amp; Structured Application</span>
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

export function CareerDetailPage() {
  const { slug } = useParams();
  const { snapshot } = useAppData();
  const vacancy = snapshot.jobs.find((j) => j.slug === slug);

  if (!vacancy) {
    return <NotFoundPage />;
  }

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Careers', href: '/careers' },
              { label: vacancy.title },
            ]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">
            {vacancy.department} · {vacancy.location} · {vacancy.employmentType}
          </p>
          <h1 className="type-page text-[var(--fg-on-dark)] max-w-4xl">
            {vacancy.title}
          </h1>
          <p className="text-lg text-[var(--fg-on-dark-muted)] max-w-2xl">
            {vacancy.summary}
          </p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            {vacancy.isPreviewFixture && (
              <Alert variant="warning" title="Preview Career Fixture">
                <p>
                  This vacancy fixture demonstrates structured role specifications and
                  privacy-compliant application validation.
                </p>
              </Alert>
            )}

            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
                  <Briefcase className="w-4 h-4" aria-hidden="true" />
                  <span>Vacancy Status</span>
                </span>
                <StatusIndicator
                  tone={vacancy.vacancyStatus === 'open' ? 'success' : 'neutral'}
                  label={vacancy.vacancyStatus.toUpperCase()}
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)]">
                <h2 className="type-card text-[var(--fg-primary)]">
                  Key Responsibilities
                </h2>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--fg-secondary)]">
                  {vacancy.responsibilities.map((item) => (
                    <li key={item} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)]">
                <h3 className="text-base font-semibold text-[var(--fg-primary)]">
                  Qualifications &amp; Background
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--fg-secondary)]">
                  {vacancy.qualifications.map((q) => (
                    <li key={q} className="leading-relaxed">
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card className="space-y-6">
              <div className="pb-4 border-b border-[var(--border-hairline)]">
                <h2 className="type-card text-[var(--fg-primary)]">
                  Structured Role Application
                </h2>
                <p className="text-sm text-[var(--fg-secondary)] mt-1">
                  Submit structured background data directly without external file
                  uploads. Applicants must confirm they are 18 years of age or older.
                </p>
              </div>
              <ApplicationForm vacancy={vacancy} />
            </Card>
          </div>
        </Container>
      </Section>
    </>
  );
}
