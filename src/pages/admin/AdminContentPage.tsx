import React, { useCallback, useEffect, useState } from 'react';
import { History, Plus, RefreshCw, Send } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { PROVENANCE_MANIFEST } from '../../content/provenance';
import { apiRequest } from '../../lib/apiClient';
import { normalizeSlug } from '../../lib/slug';
import type { ContentRecord, ContentRevision, ContentType, VerificationStatus } from '../../types/domain';
import {
  AccessibleDialog,
  Alert,
  Button,
  Card,
  InputField,
  SelectField,
  StatusIndicator,
  TextareaField,
} from '../../components/ui/Primitives';

export function AdminContentPage() {
  const { authState, refreshPublicSnapshot } = useAppData();
  const isAdmin = authState.staff?.role === 'administrator';

  const [items, setItems] = useState<ContentRecord[]>([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<ContentRecord | null>(null);
  const [revisions, setRevisions] = useState<ContentRevision[]>([]);

  // Editor fields
  const [editTitle, setEditTitle] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editBodyParagraph, setEditBodyParagraph] = useState('');
  const [editApproval, setEditApproval] = useState<VerificationStatus>('source_verified');
  const [editStatus, setEditStatus] = useState<'draft' | 'in_review'>('draft');

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newType, setNewType] = useState<ContentType>('article');
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newCategory, setNewCategory] = useState('Corporate Brief');
  const [newParagraph, setNewParagraph] = useState('');

  // Archive confirm dialog
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false);

  const [feedback, setFeedback] = useState<{ variant: 'success' | 'warning' | 'danger'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const loadList = useCallback(async () => {
    const params = new URLSearchParams();
    if (typeFilter !== 'all') params.set('type', typeFilter);
    if (search.trim()) params.set('search', search.trim());
    const res = await apiRequest<{ items: ContentRecord[] }>(`/api/admin/content?${params.toString()}`);
    if (res.ok) {
      setItems(res.data.items);
      if (!selectedId && res.data.items.length > 0) {
        setSelectedId(res.data.items[0].id);
      }
    }
  }, [typeFilter, search, selectedId]);

  const loadDetail = useCallback(async (id: string) => {
    const res = await apiRequest<{ item: ContentRecord; revisions: ContentRevision[] }>(`/api/admin/content/${id}`);
    if (res.ok) {
      const item = res.data.item;
      setSelectedItem(item);
      setRevisions(res.data.revisions);
      setEditTitle(item.title);
      setEditSlug(item.slug);
      setEditSummary(item.summary);
      setEditCategory(item.category);
      const firstPara = item.blocks.find((b) => b.type === 'paragraph');
      setEditBodyParagraph(firstPara && firstPara.type === 'paragraph' ? firstPara.text : '');
      setEditApproval(item.approvalStatus);
      setEditStatus(item.status === 'in_review' ? 'in_review' : 'draft');
    }
  }, []);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  useEffect(() => {
    if (selectedId) {
      void loadDetail(selectedId);
    }
  }, [selectedId, loadDetail]);

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    const slugVal = normalizeSlug(newSlug || newTitle);
    const res = await apiRequest<{ item: ContentRecord }>('/api/admin/content', {
      method: 'POST',
      body: JSON.stringify({
        type: newType,
        title: newTitle,
        slug: slugVal,
        summary: newSummary,
        category: newCategory,
        legalEntityAttribution: 'Stemfield Eduventures Private Limited',
        blocks: newParagraph.trim() ? [{ type: 'paragraph', text: newParagraph.trim() }] : [],
        seoTitle: `${newTitle} | Stemfield Eduventures`,
        seoDescription: newSummary.slice(0, 155),
        provenanceIds: [PROVENANCE_MANIFEST[0].id],
        approvalStatus: isAdmin ? 'source_verified' : 'unverified',
        isPreviewFixture: true,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ variant: 'danger', text: res.error.message });
    } else {
      setCreateOpen(false);
      setNewTitle('');
      setNewSlug('');
      setNewSummary('');
      setNewParagraph('');
      setSelectedId(res.data.item.id);
      setFeedback({ variant: 'success', text: `Created draft "${res.data.item.title}" (rev 1).` });
      await loadList();
    }
  };

  const handleSaveDraft = async () => {
    if (!selectedItem) return;
    setFeedback(null);
    setSaving(true);
    const nextBlocks = selectedItem.blocks.length
      ? selectedItem.blocks.map((b, idx) =>
          idx === 0 && b.type === 'paragraph' ? { ...b, text: editBodyParagraph } : b
        )
      : [{ type: 'paragraph' as const, text: editBodyParagraph }];

    const res = await apiRequest<{ item: ContentRecord }>(`/api/admin/content/${selectedItem.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        expectedRevision: selectedItem.revision,
        title: editTitle,
        slug: normalizeSlug(editSlug),
        summary: editSummary,
        category: editCategory,
        blocks: nextBlocks,
        status: editStatus,
        ...(isAdmin ? { approvalStatus: editApproval } : {}),
      }),
    });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ variant: 'danger', text: res.error.message });
    } else {
      setFeedback({ variant: 'success', text: `Saved revision ${res.data.item.revision}.` });
      await loadList();
      await loadDetail(selectedItem.id);
    }
  };

  const handlePublish = async () => {
    if (!selectedItem) return;
    setFeedback(null);
    setSaving(true);
    const res = await apiRequest<{
      record: ContentRecord;
      cacheInvalidated: boolean;
      cacheWarning?: string;
    }>(`/api/admin/content/${selectedItem.id}/publish`, {
      method: 'POST',
      body: JSON.stringify({
        expectedRevision: selectedItem.revision,
        note: 'Published via Administrator Console',
      }),
    });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ variant: 'danger', text: res.error.message });
    } else {
      setFeedback({
        variant: res.data.cacheWarning ? 'warning' : 'success',
        text:
          res.data.cacheWarning ||
          `Published "${res.data.record.title}" at revision ${res.data.record.revision}.`,
      });
      await loadList();
      await loadDetail(selectedItem.id);
      await refreshPublicSnapshot();
    }
  };

  const handleRestore = async (targetRevision: number) => {
    if (!selectedItem) return;
    setFeedback(null);
    setSaving(true);
    const res = await apiRequest<{ item: ContentRecord }>(
      `/api/admin/content/${selectedItem.id}/restore`,
      {
        method: 'POST',
        body: JSON.stringify({
          targetRevision,
          expectedRevision: selectedItem.revision,
          note: `Restored revision ${targetRevision}`,
        }),
      }
    );
    setSaving(false);
    if (!res.ok) {
      setFeedback({ variant: 'danger', text: res.error.message });
    } else {
      setFeedback({
        variant: 'success',
        text: `Restored revision ${targetRevision} into new draft revision ${res.data.item.revision}.`,
      });
      await loadList();
      await loadDetail(selectedItem.id);
    }
  };

  const handleArchive = async () => {
    if (!selectedItem) return;
    setArchiveConfirmOpen(false);
    setSaving(true);
    const res = await apiRequest<{ item: ContentRecord }>(
      `/api/admin/content/${selectedItem.id}/archive`,
      { method: 'POST', body: JSON.stringify({}) }
    );
    setSaving(false);
    if (!res.ok) {
      setFeedback({ variant: 'danger', text: res.error.message });
    } else {
      setFeedback({ variant: 'warning', text: `Archived "${res.data.item.title}".` });
      await loadList();
      await loadDetail(selectedItem.id);
      await refreshPublicSnapshot();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="type-section text-[var(--fg-primary)]">Structured Content CMS</h1>
          <p className="text-sm text-[var(--fg-secondary)]">
            Draft, review, publish, restore revisions, and archive records with optimistic
            revision locking.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Draft</span>
        </Button>
      </div>

      {!isAdmin && (
        <Alert variant="info" title="Editor Role Active">
          <p>
            You can create and edit drafts or move records to review. Publishing,
            restoring, and archiving require the Administrator role.
          </p>
        </Alert>
      )}

      {feedback && (
        <Alert variant={feedback.variant} title="CMS Operation Update">
          <p>{feedback.text}</p>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="search"
              aria-label="Search CMS records"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search drafts..."
              className="min-h-[40px] rounded-[var(--radius-control)] border border-[var(--border-strong)] px-3 text-sm"
            />
            <select
              aria-label="Filter content type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="min-h-[40px] rounded-[var(--radius-control)] border border-[var(--border-strong)] px-3 text-sm"
            >
              <option value="all">All Types</option>
              <option value="article">Articles</option>
              <option value="event">Events</option>
              <option value="solution">Solutions</option>
              <option value="institution">Institutions</option>
              <option value="page_section">Page Sections</option>
            </select>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {items.map((item) => {
              const selected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left py-3 px-2 rounded transition-colors cursor-pointer ${
                    selected ? 'bg-[var(--bg-surface-sage)]' : 'hover:bg-[var(--bg-surface-muted)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--fg-muted)] uppercase">
                      {item.type} · rev {item.revision}
                    </span>
                    <StatusIndicator
                      tone={
                        item.status === 'published'
                          ? 'success'
                          : item.status === 'archived'
                            ? 'danger'
                            : 'neutral'
                      }
                      label={item.status.toUpperCase()}
                    />
                  </div>
                  <p className="font-semibold text-sm text-[var(--fg-primary)] mt-1">
                    {item.title}
                  </p>
                  <p className="text-xs font-mono text-[var(--fg-muted)]">/{item.slug}</p>
                </button>
              );
            })}
          </div>
        </Card>

        <div className="lg:col-span-7 space-y-6">
          {selectedItem && (
            <Card className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
                <div>
                  <p className="text-xs text-[var(--fg-muted)] font-mono">
                    ID: {selectedItem.id} · Revision {selectedItem.revision} · Status:{' '}
                    {selectedItem.status}
                  </p>
                  <h2 className="type-card text-[var(--fg-primary)] mt-0.5">
                    {selectedItem.title}
                  </h2>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => void loadDetail(selectedItem.id)}
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reload Latest</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  id="cms-title"
                  label="Title"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
                <InputField
                  id="cms-slug"
                  label="Slug"
                  value={editSlug}
                  onChange={(e) => setEditSlug(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputField
                  id="cms-cat"
                  label="Category"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                />
                <SelectField
                  id="cms-status"
                  label="Workflow State"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as 'draft' | 'in_review')}
                  options={[
                    { value: 'draft', label: 'Draft' },
                    { value: 'in_review', label: 'In Review' },
                  ]}
                />
                <SelectField
                  id="cms-approval"
                  label="Provenance Approval"
                  disabled={!isAdmin}
                  value={editApproval}
                  onChange={(e) => setEditApproval(e.target.value as VerificationStatus)}
                  options={[
                    { value: 'unverified', label: 'Unverified' },
                    { value: 'source_verified', label: 'Source Verified' },
                    { value: 'approved', label: 'Approved' },
                    { value: 'rejected', label: 'Rejected' },
                  ]}
                />
              </div>

              <TextareaField
                id="cms-summary"
                label="Executive Summary"
                value={editSummary}
                onChange={(e) => setEditSummary(e.target.value)}
              />

              <TextareaField
                id="cms-body"
                label="Primary Editorial Paragraph"
                value={editBodyParagraph}
                onChange={(e) => setEditBodyParagraph(e.target.value)}
              />

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border-hairline)]">
                <Button onClick={handleSaveDraft} disabled={saving}>
                  Save Draft (rev {selectedItem.revision})
                </Button>
                {isAdmin && (
                  <>
                    <Button variant="secondary" onClick={handlePublish} disabled={saving}>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Publish Live</span>
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => setArchiveConfirmOpen(true)}
                      disabled={saving}
                    >
                      Archive
                    </Button>
                  </>
                )}
              </div>
            </Card>
          )}

          {revisions.length > 0 && (
            <Card className="space-y-4">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[var(--sf-green)]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[var(--fg-primary)]">
                  Revision History ({revisions.length})
                </h3>
              </div>
              <div className="divide-y divide-[var(--border-hairline)] text-xs">
                {revisions.map((rev) => (
                  <div key={rev.id} className="py-2.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[var(--fg-primary)]">
                        Revision {rev.revision} · {rev.note}
                      </p>
                      <p className="text-[var(--fg-muted)]">
                        {rev.actorEmail} · {rev.createdAt.slice(0, 19).replace('T', ' ')}
                      </p>
                    </div>
                    {isAdmin && selectedItem && rev.revision !== selectedItem.revision && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleRestore(rev.revision)}
                      >
                        Restore
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      <AccessibleDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New CMS Draft"
      >
        <form onSubmit={handleCreateDraft} className="space-y-4">
          <SelectField
            id="new-type"
            label="Content Type"
            value={newType}
            onChange={(e) => setNewType(e.target.value as ContentType)}
            options={[
              { value: 'article', label: 'Article' },
              { value: 'event', label: 'Event' },
              { value: 'solution', label: 'Solution' },
              { value: 'page_section', label: 'Page Section' },
            ]}
          />
          <InputField
            id="new-title"
            label="Title"
            required
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              if (!newSlug) setNewSlug(normalizeSlug(e.target.value));
            }}
          />
          <InputField
            id="new-slug"
            label="URL Slug"
            required
            value={newSlug}
            onChange={(e) => setNewSlug(e.target.value)}
          />
          <InputField
            id="new-cat"
            label="Category"
            required
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <TextareaField
            id="new-sum"
            label="Summary"
            required
            value={newSummary}
            onChange={(e) => setNewSummary(e.target.value)}
          />
          <TextareaField
            id="new-para"
            label="Editorial Content"
            value={newParagraph}
            onChange={(e) => setNewParagraph(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              Create Draft
            </Button>
          </div>
        </form>
      </AccessibleDialog>

      <AccessibleDialog
        open={archiveConfirmOpen}
        onClose={() => setArchiveConfirmOpen(false)}
        title="Archive Content Record?"
        description="Archiving removes the record from public distribution while retaining its revision history."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={() => setArchiveConfirmOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleArchive}>
            Confirm Archive
          </Button>
        </div>
      </AccessibleDialog>
    </div>
  );
}
