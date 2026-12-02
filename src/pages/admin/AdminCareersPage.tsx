import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { apiRequest } from '../../lib/apiClient';
import { normalizeSlug } from '../../lib/slug';
import { canTransitionApplicationStatus } from '../../lib/workflows';
import type {
  ApplicationStatus,
  JobApplicationRecord,
  JobVacancy,
  VacancyStatus,
} from '../../types/domain';
import {
  AccessibleDialog,
  Alert,
  Button,
  Card,
  InputField,
  StatusIndicator,
  TextareaField,
} from '../../components/ui/Primitives';

const APP_STATUSES: ApplicationStatus[] = [
  'submitted',
  'shortlisted',
  'interviewing',
  'closed',
  'archived',
];

export function AdminCareersPage() {
  const { refreshPublicSnapshot } = useAppData();
  const [jobs, setJobs] = useState<JobVacancy[]>([]);
  const [apps, setApps] = useState<JobApplicationRecord[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteApp, setDeleteApp] = useState<JobApplicationRecord | null>(null);
  const [feedback, setFeedback] = useState<{ variant: 'success' | 'danger'; text: string } | null>(null);

  // Create job form
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('STEM Curriculum & Labs');
  const [location, setLocation] = useState('Jabalpur, MP');
  const [employmentType, setEmploymentType] = useState('Full-time');
  const [summary, setSummary] = useState('');

  const loadAll = useCallback(async () => {
    const [jobsRes, appsRes] = await Promise.all([
      apiRequest<{ items: JobVacancy[] }>('/api/admin/careers'),
      apiRequest<{ items: JobApplicationRecord[] }>('/api/admin/applications'),
    ]);
    if (jobsRes.ok) setJobs(jobsRes.data.items);
    if (appsRes.ok) setApps(appsRes.data.items);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await apiRequest<{ item: JobVacancy }>('/api/admin/careers', {
      method: 'POST',
      body: JSON.stringify({
        title,
        slug: normalizeSlug(title),
        department,
        location,
        employmentType,
        summary,
        responsibilities: ['Curriculum and institutional facilitation aligned to STEM pedagogy.'],
        qualifications: ['Demonstrated academic or applied STEM facilitation background.'],
        vacancyStatus: 'open',
        approvalStatus: 'source_verified',
        isPreviewFixture: true,
      }),
    });
    if (!res.ok) {
      setFeedback({ variant: 'danger', text: res.error.message });
    } else {
      setCreateOpen(false);
      setTitle('');
      setSummary('');
      setFeedback({ variant: 'success', text: `Created vacancy "${res.data.item.title}".` });
      await loadAll();
      await refreshPublicSnapshot();
    }
  };

  const handleJobStatus = async (job: JobVacancy, vacancyStatus: VacancyStatus) => {
    const res = await apiRequest(`/api/admin/careers/${job.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ vacancyStatus }),
    });
    if (res.ok) {
      setFeedback({ variant: 'success', text: `Updated "${job.title}" to ${vacancyStatus}.` });
      await loadAll();
      await refreshPublicSnapshot();
    }
  };

  const handleAppTransition = async (app: JobApplicationRecord, nextStatus: ApplicationStatus) => {
    const res = await apiRequest(`/api/admin/applications/${app.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      setFeedback({ variant: 'danger', text: res.error.message });
    } else {
      setFeedback({ variant: 'success', text: `Moved ${app.referenceCode} to ${nextStatus}.` });
      await loadAll();
    }
  };

  const handleDeleteApp = async () => {
    if (!deleteApp) return;
    const res = await apiRequest(`/api/admin/applications/${deleteApp.id}`, { method: 'DELETE' });
    setDeleteApp(null);
    if (res.ok) {
      setFeedback({ variant: 'success', text: `Deleted application ${deleteApp.referenceCode}.` });
      await loadAll();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="type-section">Careers &amp; Applicant Management</h1>
          <p className="text-sm text-[var(--fg-secondary)]">
            Manage open/closed vacancies and triage structured candidate submissions.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Create Vacancy</span>
        </Button>
      </div>

      {feedback && (
        <Alert variant={feedback.variant} title="Careers Update">
          <p>{feedback.text}</p>
        </Alert>
      )}

      <div className="space-y-4">
        <h2 className="type-card">Vacancy Listings ({jobs.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <Card key={job.id} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[var(--fg-muted)]">{job.department}</span>
                <StatusIndicator
                  tone={job.vacancyStatus === 'open' ? 'success' : 'neutral'}
                  label={job.vacancyStatus.toUpperCase()}
                />
              </div>
              <h3 className="font-semibold text-[var(--fg-primary)]">{job.title}</h3>
              <p className="text-xs text-[var(--fg-secondary)]">{job.summary}</p>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-hairline)]">
                {job.vacancyStatus !== 'open' && (
                  <Button size="sm" variant="secondary" onClick={() => handleJobStatus(job, 'open')}>
                    Open Role
                  </Button>
                )}
                {job.vacancyStatus === 'open' && (
                  <Button size="sm" variant="secondary" onClick={() => handleJobStatus(job, 'closed')}>
                    Close Role
                  </Button>
                )}
                {job.vacancyStatus !== 'archived' && (
                  <Button size="sm" variant="ghost" onClick={() => handleJobStatus(job, 'archived')}>
                    Archive
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-[var(--border-hairline)]">
        <h2 className="type-card">Structured Applications ({apps.length})</h2>
        <div className="space-y-4">
          {apps.map((app) => (
            <Card key={app.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold">{app.referenceCode}</span>
                    <StatusIndicator tone="info" label={app.status.toUpperCase()} />
                    {app.isDemoSubmission && (
                      <StatusIndicator tone="warning" label="Demo Applicant" />
                    )}
                  </div>
                  <h3 className="font-semibold text-[var(--fg-primary)] mt-1">
                    {app.applicantName} — {app.jobTitle}
                  </h3>
                  <p className="text-xs text-[var(--fg-muted)]">
                    {app.email} · {app.currentLocation} · {app.yearsExperience} yrs experience
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setDeleteApp(app)}
                  aria-label={`Delete application ${app.referenceCode}`}
                >
                  <Trash2 className="w-4 h-4 text-[var(--status-danger-fg)]" />
                </Button>
              </div>
              <p className="text-sm text-[var(--fg-secondary)]">{app.professionalSummary}</p>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-hairline)]">
                {APP_STATUSES.filter(
                  (st) => st !== app.status && canTransitionApplicationStatus(app.status, st)
                ).map((st) => (
                  <Button
                    key={st}
                    size="sm"
                    variant="secondary"
                    onClick={() => handleAppTransition(app, st)}
                  >
                    Move to {st}
                  </Button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>

      <AccessibleDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Vacancy Fixture"
      >
        <form onSubmit={handleCreateJob} className="space-y-4">
          <InputField id="job-title" label="Role Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <InputField id="job-dept" label="Department" required value={department} onChange={(e) => setDepartment(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <InputField id="job-loc" label="Location" required value={location} onChange={(e) => setLocation(e.target.value)} />
            <InputField id="job-type" label="Employment Type" required value={employmentType} onChange={(e) => setEmploymentType(e.target.value)} />
          </div>
          <TextareaField id="job-sum" label="Role Summary" required value={summary} onChange={(e) => setSummary(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create Vacancy</Button>
          </div>
        </form>
      </AccessibleDialog>

      <AccessibleDialog
        open={Boolean(deleteApp)}
        onClose={() => setDeleteApp(null)}
        title="Delete Application Under Retention Policy?"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={() => setDeleteApp(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDeleteApp}>Confirm Deletion</Button>
        </div>
      </AccessibleDialog>
    </div>
  );
}
