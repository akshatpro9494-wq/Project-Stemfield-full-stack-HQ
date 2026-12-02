import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { LocalWorkflowDemo } from './LocalWorkflowDemo';
import { apiRequest } from '../../lib/apiClient';
import {
  Alert,
  Button,
  CheckboxField,
  InputField,
  SelectField,
  TextareaField,
} from '../../components/ui/Primitives';

interface EnquiryFormProps {
  defaultCategory?: string;
  defaultSolution?: string;
}

export function EnquiryForm({
  defaultCategory = 'Institutional Partnership',
  defaultSolution = '',
}: EnquiryFormProps) {
  const { snapshot } = useAppData();
  const liveEnabled = snapshot.settings.liveFormsEnabled;
  const isProdApproved = snapshot.settings.companyApprovalMode === 'approved_production';

  const [demoMode, setDemoMode] = useState(!liveEnabled);
  const [contactName, setContactName] = useState('');
  const [organization, setOrganization] = useState('');
  const [professionalRole, setProfessionalRole] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [relatedSolution, setRelatedSolution] = useState(defaultSolution);
  const [message, setMessage] = useState('');
  const [privacyAck, setPrivacyAck] = useState(false);

  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `enq-${Date.now()}-${Math.random().toString(16).slice(2)}`
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    referenceCode: string;
    isDemoSubmission: boolean;
    deduplicated: boolean;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (contactName.trim().length < 2) {
      setErrorMsg('Please enter your full name (minimum 2 characters).');
      return;
    }
    if (organization.trim().length < 2) {
      setErrorMsg('Please enter your organization or school name.');
      return;
    }
    if (message.trim().length < 20) {
      setErrorMsg('Please provide at least 20 characters describing your enquiry.');
      return;
    }
    if (!privacyAck) {
      setErrorMsg('Please acknowledge the provisional privacy notice before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{
        referenceCode: string;
        isDemoSubmission: boolean;
        deduplicated: boolean;
      }>('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          contactName,
          organization,
          professionalRole,
          email,
          telephone,
          category,
          relatedSolution,
          message,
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
      setErrorMsg('Network failure while transmitting enquiry. Please retry safely.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setContactName('');
    setOrganization('');
    setProfessionalRole('');
    setEmail('');
    setTelephone('');
    setMessage('');
    setPrivacyAck(false);
    setReceipt(null);
    setErrorMsg(null);
    setIdempotencyKey(
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `enq-${Date.now()}-${Math.random().toString(16).slice(2)}`
    );
  };

  if (snapshot.settings.publicDemoReadOnly) {
    return <LocalWorkflowDemo kind="enquiry" />;
  }

  if (receipt) {
    return (
      <div className="space-y-4">
        <Alert variant="success" title="Enquiry Recorded">
          <p>
            Reference Number:{' '}
            <strong className="font-mono tabular-nums">{receipt.referenceCode}</strong>
          </p>
          <p className="mt-1">
            {receipt.isDemoSubmission
              ? 'Recorded in isolated Synthetic Demonstration storage only. No real corporate dispatch occurred.'
              : 'Your institutional enquiry has been recorded for administrative review.'}
          </p>
        </Alert>
        <Button variant="secondary" onClick={resetForm}>
          Submit Another Enquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {!liveEnabled && (
        <Alert variant="warning" title="Live Personal-Data Collection Disabled">
          <p>
            Official live enquiry collection is disabled pending company authorization, approved privacy
            policies, and bot protection configuration.{' '}
            {!isProdApproved &&
              'You can switch to Synthetic Demonstration Mode below to test validation and receipt generation with fictional test data.'}
          </p>
        </Alert>
      )}

      {!isProdApproved && (
        <div className="rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[var(--fg-primary)]">
              Submission Mode: {demoMode ? 'Synthetic Demonstration Mode' : 'Live Submission Mode'}
            </p>
            <p className="text-xs text-[var(--fg-muted)]">
              {demoMode
                ? 'Isolated preview storage. Do not enter sensitive personal data.'
                : 'Requires LIVE_FORMS_ENABLED=true and approved privacy governance.'}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button
              size="sm"
              variant={demoMode ? 'primary' : 'secondary'}
              onClick={() => setDemoMode(true)}
            >
              Demo Mode
            </Button>
            <Button
              size="sm"
              variant={!demoMode ? 'primary' : 'secondary'}
              onClick={() => setDemoMode(false)}
            >
              Live Mode
            </Button>
          </div>
        </div>
      )}

      {errorMsg && (
        <Alert variant="danger" title="Submission Error">
          <p>{errorMsg}</p>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          id="enq-name"
          label="Contact Name"
          required
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
          placeholder={demoMode ? 'Sample Coordinator' : 'Full name'}
        />
        <InputField
          id="enq-org"
          label="Institution / Organization"
          required
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
          placeholder={demoMode ? 'Example Academy' : 'Organization name'}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          id="enq-role"
          label="Professional Role"
          required
          value={professionalRole}
          onChange={(e) => setProfessionalRole(e.target.value)}
          placeholder="Principal, Trustee, Academic Lead"
        />
        <InputField
          id="enq-email"
          type="email"
          label="Email Address"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={demoMode ? 'demo@example.invalid' : 'name@institution.org'}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField
          id="enq-phone"
          type="tel"
          label="Telephone (Optional)"
          value={telephone}
          onChange={(e) => setTelephone(e.target.value)}
          placeholder="Optional contact number"
        />
        <SelectField
          id="enq-category"
          label="Enquiry Category"
          required
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={[
            { value: 'Institutional Partnership', label: 'Institutional Partnership' },
            { value: 'STEM Laboratory Solutions', label: 'STEM Laboratory Solutions' },
            { value: 'Curriculum & Educator Development', label: 'Curriculum & Educator Development' },
            { value: 'Ecosystem Collaboration', label: 'Ecosystem Collaboration' },
            { value: 'General Corporate Enquiry', label: 'General Corporate Enquiry' },
          ]}
        />
      </div>

      <SelectField
        id="enq-solution"
        label="Relevant Solution Area (Optional)"
        value={relatedSolution}
        onChange={(e) => setRelatedSolution(e.target.value)}
        options={[
          { value: '', label: 'Select a focus area (optional)' },
          ...snapshot.solutions.map((s) => ({ value: s.title, label: s.title })),
        ]}
      />

      <TextareaField
        id="enq-message"
        label="Enquiry Details"
        required
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Describe your institutional context, goals, and timeline..."
        hint="Minimum 20 characters. Do not include student records or sensitive personal documents."
      />

      <CheckboxField
        id="enq-privacy"
        checked={privacyAck}
        onChange={(e) => setPrivacyAck(e.target.checked)}
        label={
          <span>
            I acknowledge the{' '}
            <Link to="/privacy" className="underline text-[var(--sf-green)]">
              provisional privacy notice
            </Link>{' '}
            and understand whether this form is operating in demonstration or authorized mode.
          </span>
        }
      />

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button type="submit" disabled={submitting}>
          {submitting
            ? 'Submitting...'
            : demoMode
              ? 'Submit Demo Enquiry'
              : 'Submit Institutional Enquiry'}
        </Button>
      </div>
    </form>
  );
}
