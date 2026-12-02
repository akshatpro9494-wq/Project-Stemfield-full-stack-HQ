import React, { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/apiClient';
import { canTransitionEnquiryStatus } from '../../lib/workflows';
import type { EnquiryRecord, EnquiryStatus } from '../../types/domain';
import {
  AccessibleDialog,
  Alert,
  Button,
  Card,
  EmptyState,
  InputField,
  StatusIndicator,
} from '../../components/ui/Primitives';

const ALL_STATUSES: EnquiryStatus[] = [
  'received',
  'under_review',
  'contacted',
  'resolved',
  'archived',
];

export function AdminEnquiriesPage() {
  const [items, setItems] = useState<EnquiryRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<EnquiryRecord | null>(null);
  const [feedback, setFeedback] = useState<{ variant: 'success' | 'danger'; text: string } | null>(null);

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (search.trim()) params.set('search', search.trim());
    const res = await apiRequest<{ items: EnquiryRecord[] }>(`/api/admin/enquiries?${params.toString()}`);
    if (res.ok) setItems(res.data.items);
  }, [statusFilter, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleTransition = async (enq: EnquiryRecord, nextStatus: EnquiryStatus) => {
    setFeedback(null);
    const note = noteInputs[enq.id]?.trim();
    const res = await apiRequest<{ item: EnquiryRecord }>(`/api/admin/enquiries/${enq.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus, ...(note ? { note } : {}) }),
    });
    if (!res.ok) {
      setFeedback({ variant: 'danger', text: res.error.message });
    } else {
      setFeedback({ variant: 'success', text: `Updated ${enq.referenceCode} to ${nextStatus}.` });
      setNoteInputs((prev) => ({ ...prev, [enq.id]: '' }));
      await load();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await apiRequest(`/api/admin/enquiries/${deleteTarget.id}`, { method: 'DELETE' });
    setDeleteTarget(null);
    if (!res.ok) {
      setFeedback({ variant: 'danger', text: res.error.message });
    } else {
      setFeedback({ variant: 'success', text: `Deleted ${deleteTarget.referenceCode} under retention policy.` });
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-section">Partnership &amp; Corporate Enquiries</h1>
        <p className="text-sm text-[var(--fg-secondary)]">
          Filter enquiries, advance valid workflow states, add staff notes, and enforce
          retention cleanup.
        </p>
      </div>

      {feedback && (
        <Alert variant={feedback.variant} title="Enquiry Workflow Update">
          <p>{feedback.text}</p>
        </Alert>
      )}

      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          aria-label="Search enquiries"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reference code, organization, contact..."
          className="min-h-[40px] flex-1 rounded-[var(--radius-control)] border border-[var(--border-strong)] px-3 text-sm"
        />
        <select
          aria-label="Filter enquiry status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[40px] rounded-[var(--radius-control)] border border-[var(--border-strong)] px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Card>

      {items.length === 0 ? (
        <EmptyState
          title="No matching enquiries"
          description="Try clearing search filters or test submitting a demo enquiry on /partnerships."
        />
      ) : (
        <div className="space-y-4">
          {items.map((enq) => (
            <Card key={enq.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--fg-primary)]">
                      {enq.referenceCode}
                    </span>
                    <StatusIndicator
                      tone={enq.status === 'resolved' ? 'success' : enq.status === 'archived' ? 'neutral' : 'info'}
                      label={enq.status.toUpperCase()}
                    />
                    {enq.isDemoSubmission && (
                      <StatusIndicator tone="warning" label="Demo Submission" />
                    )}
                  </div>
                  <h2 className="type-card mt-1">
                    {enq.organization} — {enq.contactName}
                  </h2>
                  <p className="text-xs text-[var(--fg-muted)]">
                    {enq.professionalRole} · {enq.email} · {enq.category}
                    {enq.relatedSolution ? ` · Solution: ${enq.relatedSolution}` : ''}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setDeleteTarget(enq)}
                  aria-label={`Delete enquiry ${enq.referenceCode}`}
                >
                  <Trash2 className="w-4 h-4 text-[var(--status-danger-fg)]" />
                </Button>
              </div>

              <p className="text-sm text-[var(--fg-secondary)] leading-relaxed bg-[var(--bg-surface-muted)] p-3 rounded-[var(--radius-control)]">
                {enq.message}
              </p>

              {enq.notes.length > 0 && (
                <div className="text-xs text-[var(--fg-muted)] space-y-1">
                  <p className="font-semibold text-[var(--fg-secondary)]">Staff Notes:</p>
                  {enq.notes.map((n, i) => (
                    <p key={i}>{n}</p>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-col md:flex-row md:items-end justify-between gap-3">
                <div className="flex-1">
                  <InputField
                    id={`note-${enq.id}`}
                    label="Add Review Note (Optional)"
                    value={noteInputs[enq.id] || ''}
                    onChange={(e) =>
                      setNoteInputs((prev) => ({ ...prev, [enq.id]: e.target.value }))
                    }
                    placeholder="Record outreach or follow-up note..."
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {ALL_STATUSES.filter(
                    (st) => st !== enq.status && canTransitionEnquiryStatus(enq.status, st)
                  ).map((nextSt) => (
                    <Button
                      key={nextSt}
                      size="sm"
                      variant="secondary"
                      onClick={() => handleTransition(enq, nextSt)}
                    >
                      Mark {nextSt.replace('_', ' ')}
                    </Button>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <AccessibleDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Enquiry Under Retention Policy?"
        description={`This permanently removes ${deleteTarget?.referenceCode} and records the deletion in the audit log.`}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Confirm Retention Deletion
          </Button>
        </div>
      </AccessibleDialog>
    </div>
  );
}
