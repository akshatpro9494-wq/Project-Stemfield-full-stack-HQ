import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { LocalWorkflowDemo } from './LocalWorkflowDemo';
import { apiRequest } from '../../lib/apiClient';
import type { JobVacancy } from '../../types/domain';
import {
  Alert,
  Button,
  CheckboxField,
  InputField,
  TextareaField,
} from '../../components/ui/Primitives';

export function ApplicationForm({ vacancy }: { vacancy: JobVacancy }) {
  const { snapshot } = useAppData();
  const liveEnabled = snapshot.settings.liveFormsEnabled;
  const isProdApproved = snapshot.settings.companyApprovalMode === 'approved_production';

  const [demoMode, setDemoMode] = useState(!liveEnabled);
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [currentLocation, setCurrentLocation] = useState('');
  const [yearsExperience, setYearsExperience] = useState('2');
  const [professionalSummary, setProfessionalSummary] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [privacyAck, setPrivacyAck] = useState(false);

  const [idempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `app-${Date.now()}-${Math.random().toString(16).slice(2)}`
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    referenceCode: string;
    jobTitle: string;
    isDemoSubmission: boolean;
  } | null>(null);

  if (vacancy.vacancyStatus !== 'open') {
    return (
      <Alert variant="info" title="Vacancy Closed">
        <p>
          This position is currently <strong>{vacancy.vacancyStatus}</strong> and is not accepting new
          applications.
        </p>
      </Alert>
    );
  }

  if (snapshot.settings.publicDemoReadOnly) {
    return <LocalWorkflowDemo kind="application" />;
  }

  if (receipt) {
    return (
      <Alert variant="success" title="Application Recorded">
        <p>
          Reference Number:{' '}
          <strong className="font-mono tabular-nums">{receipt.referenceCode}</strong>
        </p>
        <p className="mt-1">
          Role: {receipt.jobTitle}.{' '}
          {receipt.isDemoSubmission
            ? 'Stored in isolated Synthetic Demonstration storage only.'
            : 'Thank you for submitting your structured application.'}
        </p>
      </Alert>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!adultConfirmed) {
      setErrorMsg('You must confirm you are 18 years of age or older.');
      return;
    }
    if (!privacyAck) {
      setErrorMsg('You must acknowledge the provisional application notice.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{
        referenceCode: string;
        jobTitle: string;
        isDemoSubmission: boolean;
      }>('/api/applications', {
        method: 'POST',
        body: JSON.stringify({
          jobId: vacancy.id,
          applicantName,
          email,
          telephone,
          currentLocation,
          yearsExperience: Number(yearsExperience) || 0,
          professionalSummary,
          portfolioUrl,
          adultConfirmed: true,
          privacyAcknowledged: true,
          demoMode,
          idempotencyKey,
        }),
      });
      if (!res.ok) {
        setErrorMsg(res.error.message);
      } else {
        setReceipt(res.data);
      }
    } catch {
      setErrorMsg('Network failure while submitting application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {!liveEnabled && (
        <Alert variant="warning" title="Live Candidate Collection Disabled">
          <p>
            Official applicant data collection requires company authorization and approved privacy
            terms. Use Synthetic Demonstration Mode below to verify application validation and
            reference receipting.
          </p>
        </Alert>
      )}

      {!isProdApproved && (
        <div className="rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold">
            Mode: {demoMode ? 'Synthetic Demonstration' : 'Live Submission'}
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant={demoMode ? 'primary' : 'secondary'} onClick={() => setDemoMode(true)}>
              Demo Mode
            </Button>
            <Button size="sm" variant={!demoMode ? 'primary' : 'secondary'} onClick={() => setDemoMode(false)}>
              Live Mode
            </Button>
          </div>
        </div>
      )}

      {errorMsg && (
        <Alert variant="danger" title="Application Validation Error">
          <p>{errorMsg}</p>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          id="app-name"
          label="Full Name"
          required
          value={applicantName}
          onChange={(e) => setApplicantName(e.target.value)}
        />
        <InputField
          id="app-email"
          type="email"
          label="Email Address"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={demoMode ? 'applicant@example.invalid' : 'you@domain.com'}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InputField
          id="app-phone"
          type="tel"
          label="Telephone (Optional)"
          value={telephone}
          onChange={(e) => setTelephone(e.target.value)}
        />
        <InputField
          id="app-location"
          label="Current City / Region"
          required
          value={currentLocation}
          onChange={(e) => setCurrentLocation(e.target.value)}
        />
        <InputField
          id="app-exp"
          type="number"
          min={0}
          max={60}
          label="Years of Experience"
          required
          value={yearsExperience}
          onChange={(e) => setYearsExperience(e.target.value)}
        />
      </div>

      <InputField
        id="app-portfolio"
        type="url"
        label="Professional Profile / Portfolio URL (Optional)"
        value={portfolioUrl}
        onChange={(e) => setPortfolioUrl(e.target.value)}
        placeholder="https://..."
      />

      <TextareaField
        id="app-summary"
        label="Structured Professional Summary"
        required
        value={professionalSummary}
        onChange={(e) => setProfessionalSummary(e.target.value)}
        hint="Minimum 30 characters. Do not submit identity document numbers, sensitive personal records, or file uploads."
      />

      <CheckboxField
        id="app-adult"
        checked={adultConfirmed}
        onChange={(e) => setAdultConfirmed(e.target.checked)}
        label="I confirm that I am 18 years of age or older."
      />

      <CheckboxField
        id="app-privacy"
        checked={privacyAck}
        onChange={(e) => setPrivacyAck(e.target.checked)}
        label={
          <span>
            I acknowledge the{' '}
            <Link to="/privacy" className="underline text-[var(--sf-green)]">
              provisional privacy notice
            </Link>{' '}
            governing structured application data.
          </span>
        }
      />

      <Button type="submit" disabled={submitting}>
        {submitting ? 'Submitting...' : demoMode ? 'Submit Demo Application' : 'Submit Application'}
      </Button>
    </form>
  );
}
