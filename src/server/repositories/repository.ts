import crypto from 'node:crypto';
import {
  SEED_AUDIT_LOGS,
  SEED_CONTENT_DRAFTS,
  SEED_DEMO_APPLICATIONS,
  SEED_DEMO_ENQUIRIES,
  SEED_DEMO_STAFF,
  SEED_INSIGHTS,
  SEED_INSTITUTIONS,
  SEED_JOBS,
  SEED_MEDIA,
  SEED_PROJECTS,
  SEED_REVISIONS,
  SEED_SETTINGS,
  SEED_SOLUTIONS,
} from '../../content/seedData.js';
import {
  canModifyStaffMember,
  canTransitionApplicationStatus,
  canTransitionEnquiryStatus,
  checkRevisionPrecondition,
  generateOpaqueReference,
  validatePublicationPreconditions,
} from '../../lib/workflows.js';
import type {
  ApplicationStatus,
  AuditLogEntry,
  ContentRecord,
  ContentRevision,
  EnquiryRecord,
  EnquiryStatus,
  InnovationProject,
  InsightItem,
  InstitutionProfile,
  JobApplicationRecord,
  JobVacancy,
  MediaAsset,
  SiteSettings,
  SolutionProfile,
  StaffMember,
  StaffRole,
} from '../../types/domain.js';

export class DomainError extends Error {
  status: number;
  code: string;
  publicMessage: string;

  constructor(status: number, code: string, publicMessage: string) {
    super(publicMessage);
    this.status = status;
    this.code = code;
    this.publicMessage = publicMessage;
  }
}

export interface ActorContext {
  uid: string;
  email: string;
  role: StaffRole;
}

export class StemfieldRepository {
  private drafts = new Map<string, ContentRecord>();
  private published = new Map<string, ContentRecord>();
  private revisions: ContentRevision[] = [];
  private institutions = new Map<string, InstitutionProfile>();
  private solutions = new Map<string, SolutionProfile>();
  private projects = new Map<string, InnovationProject>();
  private insights = new Map<string, InsightItem>();
  private jobs = new Map<string, JobVacancy>();
  private enquiries = new Map<string, EnquiryRecord>();
  private enquiryIdempotency = new Map<string, string>();
  private applications = new Map<string, JobApplicationRecord>();
  private applicationIdempotency = new Map<string, string>();
  private media = new Map<string, MediaAsset>();
  private staff = new Map<string, StaffMember>();
  private auditLogs: AuditLogEntry[] = [];
  private rateLimits = new Map<string, { count: number; windowStartMs: number }>();
  private settings: SiteSettings;
  private readonly mode: 'development' | 'preview' | 'production';
  private cacheInvalidator?: () => Promise<void>;

  constructor(
    mode: 'development' | 'preview' | 'production',
    initialCompanyApprovalMode: 'preview_concept' | 'approved_production',
    initialLiveFormsEnabled: boolean,
    cacheInvalidator?: () => Promise<void>,
    private readonly publicDemoReadOnly = false
  ) {
    this.mode = mode;
    this.cacheInvalidator = cacheInvalidator;
    this.settings = {
      ...SEED_SETTINGS,
      companyApprovalMode: initialCompanyApprovalMode,
      liveFormsEnabled: initialLiveFormsEnabled,
    };

    for (const d of SEED_CONTENT_DRAFTS) {
      this.drafts.set(d.id, structuredClone(d));
      if (d.status === 'published') {
        this.published.set(d.id, structuredClone(d));
      }
    }
    this.revisions = SEED_REVISIONS.map((r) => structuredClone(r));
    for (const inst of SEED_INSTITUTIONS) this.institutions.set(inst.id, structuredClone(inst));
    for (const sol of SEED_SOLUTIONS) this.solutions.set(sol.id, structuredClone(sol));
    for (const proj of SEED_PROJECTS) this.projects.set(proj.id, structuredClone(proj));
    for (const ins of SEED_INSIGHTS) this.insights.set(ins.id, structuredClone(ins));
    for (const job of SEED_JOBS) this.jobs.set(job.id, structuredClone(job));
    for (const m of SEED_MEDIA) this.media.set(m.id, structuredClone(m));

    // Only seed synthetic demo staff/enquiries/applications outside strict production mode
    if (mode !== 'production') {
      for (const s of SEED_DEMO_STAFF) this.staff.set(s.uid, structuredClone(s));
      for (const e of SEED_DEMO_ENQUIRIES) {
        this.enquiries.set(e.id, structuredClone(e));
        this.enquiryIdempotency.set(e.idempotencyKey, e.id);
      }
      for (const a of SEED_DEMO_APPLICATIONS) {
        this.applications.set(a.id, structuredClone(a));
        this.applicationIdempotency.set(a.idempotencyKey, a.id);
      }
    }
    this.auditLogs = SEED_AUDIT_LOGS.map((a) => structuredClone(a));
  }

  setCacheInvalidator(fn: () => Promise<void>): void {
    this.cacheInvalidator = fn;
  }

  getSettings(): SiteSettings {
    return structuredClone(this.settings);
  }

  getPublicSnapshot() {
    const isProdApproved = this.settings.companyApprovalMode === 'approved_production';
    const filterPreview = <T extends { isPreviewFixture: boolean }>(arr: T[]) =>
      isProdApproved ? arr.filter((item) => !item.isPreviewFixture) : arr;

    return {
      institutions: filterPreview(
        Array.from(this.institutions.values()).filter((i) => i.status === 'published')
      ),
      solutions: filterPreview(
        Array.from(this.solutions.values()).filter((s) => s.status === 'published')
      ),
      projects: filterPreview(
        Array.from(this.projects.values()).filter((p) => p.status === 'published')
      ),
      insights: filterPreview(
        Array.from(this.insights.values()).filter((i) => i.status === 'published')
      ),
      jobs: filterPreview(
        Array.from(this.jobs.values()).filter(
          (j) => j.vacancyStatus === 'open' || j.vacancyStatus === 'closed'
        )
      ),
      publishedContent: filterPreview(
        Array.from(this.published.values()).filter((c) => c.status === 'published')
      ),
      media: Array.from(this.media.values()),
      settings: {
        companyApprovalMode: this.settings.companyApprovalMode,
        liveFormsEnabled: this.settings.liveFormsEnabled && !this.publicDemoReadOnly,
        publicDemoReadOnly: this.publicDemoReadOnly,
      },
    };
  }

  // Rate limiting
  checkRateLimit(bucketKey: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now();
    const existing = this.rateLimits.get(bucketKey);
    if (!existing || now - existing.windowStartMs > windowMs) {
      this.rateLimits.set(bucketKey, { count: 1, windowStartMs: now });
      return true;
    }
    if (existing.count >= maxRequests) {
      return false;
    }
    existing.count += 1;
    return true;
  }

  // Staff Registry
  getStaffByUid(uid: string): StaffMember | undefined {
    const s = this.staff.get(uid);
    return s ? structuredClone(s) : undefined;
  }

  getStaffByEmail(email: string): StaffMember | undefined {
    const lower = email.toLowerCase().trim();
    for (const member of this.staff.values()) {
      if (member.email.toLowerCase() === lower) {
        return structuredClone(member);
      }
    }
    return undefined;
  }

  hasAnyActiveAdmin(): boolean {
    for (const member of this.staff.values()) {
      if (member.role === 'administrator' && member.active && !member.isDemoStaff) {
        return true;
      }
    }
    return false;
  }

  provisionFirstAdmin(uid: string, email: string, displayName: string): StaffMember {
    if (this.hasAnyActiveAdmin()) {
      throw new DomainError(
        409,
        'ADMIN_ALREADY_PROVISIONED',
        'An active administrator already exists. Use the administrator portal to add staff.'
      );
    }
    const now = new Date().toISOString();
    const admin: StaffMember = {
      uid,
      email: email.toLowerCase().trim(),
      displayName,
      role: 'administrator',
      active: true,
      isDemoStaff: false,
      createdAt: now,
      updatedAt: now,
    };
    this.staff.set(uid, admin);
    this.appendAudit(
      { uid, email: admin.email, role: 'administrator' },
      'STAFF_FIRST_ADMIN_PROVISIONED',
      'staff',
      uid,
      `Provisioned initial administrator account (${admin.email}).`
    );
    return structuredClone(admin);
  }

  listStaff(): StaffMember[] {
    return Array.from(this.staff.values())
      .map((s) => structuredClone(s))
      .sort((a, b) => a.email.localeCompare(b.email));
  }

  createStaffMember(
    actor: ActorContext,
    input: { email: string; displayName: string; role: 'editor' | 'administrator'; active: boolean }
  ): StaffMember {
    const existing = this.getStaffByEmail(input.email);
    if (existing) {
      throw new DomainError(409, 'STAFF_EXISTS', 'A staff record with this email already exists.');
    }
    const now = new Date().toISOString();
    const uid = `staff-${crypto.randomUUID().slice(0, 12)}`;
    const member: StaffMember = {
      uid,
      email: input.email.toLowerCase().trim(),
      displayName: input.displayName,
      role: input.role,
      active: input.active,
      createdAt: now,
      updatedAt: now,
    };
    this.staff.set(uid, member);
    this.appendAudit(
      actor,
      'STAFF_CREATED',
      'staff',
      uid,
      `Added ${member.role} account for ${member.email}.`
    );
    return structuredClone(member);
  }

  updateStaffMember(
    actor: ActorContext,
    targetUid: string,
    patch: { displayName?: string; role?: 'editor' | 'administrator'; active?: boolean }
  ): StaffMember {
    const existing = this.staff.get(targetUid);
    if (!existing) {
      throw new DomainError(404, 'STAFF_NOT_FOUND', 'Staff member not found.');
    }
    const guard = canModifyStaffMember(
      Array.from(this.staff.values()),
      targetUid,
      patch.role,
      patch.active
    );
    if (!guard.ok) {
      throw new DomainError(409, 'LAST_ADMIN_PROTECTED', guard.reason);
    }
    const updated: StaffMember = {
      ...existing,
      displayName: patch.displayName ?? existing.displayName,
      role: patch.role ?? existing.role,
      active: patch.active ?? existing.active,
      updatedAt: new Date().toISOString(),
    };
    this.staff.set(targetUid, updated);
    this.appendAudit(
      actor,
      'STAFF_UPDATED',
      'staff',
      targetUid,
      `Updated staff member ${updated.email} (role: ${updated.role}, active: ${updated.active}).`
    );
    return structuredClone(updated);
  }

  // Content CMS
  listDrafts(filters?: { type?: string; search?: string }): ContentRecord[] {
    let list = Array.from(this.drafts.values());
    if (filters?.type && filters.type !== 'all') {
      list = list.filter((d) => d.type === filters.type);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase().trim();
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.slug.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
      );
    }
    return list
      .map((d) => structuredClone(d))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  getDraft(id: string): ContentRecord {
    const found = this.drafts.get(id);
    if (!found) {
      throw new DomainError(404, 'CONTENT_NOT_FOUND', 'Content record not found.');
    }
    return structuredClone(found);
  }

  getRevisionsForContent(contentId: string): ContentRevision[] {
    return this.revisions
      .filter((r) => r.contentId === contentId)
      .map((r) => structuredClone(r))
      .sort((a, b) => b.revision - a.revision);
  }

  createDraft(
    actor: ActorContext,
    input: Omit<
      ContentRecord,
      'id' | 'status' | 'revision' | 'createdAt' | 'updatedAt' | 'publishedAt' | 'editorId'
    >
  ): ContentRecord {
    for (const existing of this.drafts.values()) {
      if (existing.slug === input.slug && existing.type === input.type) {
        throw new DomainError(
          409,
          'SLUG_CONFLICT',
          `A ${input.type} record with slug "${input.slug}" already exists.`
        );
      }
    }
    const now = new Date().toISOString();
    const id = `cnt-${crypto.randomUUID().slice(0, 12)}`;
    const record: ContentRecord = {
      ...input,
      id,
      status: 'draft',
      revision: 1,
      createdAt: now,
      updatedAt: now,
      editorId: actor.uid,
    };
    this.drafts.set(id, record);
    this.revisions.push({
      id: `rev-${crypto.randomUUID().slice(0, 10)}`,
      contentId: id,
      revision: 1,
      snapshot: structuredClone(record),
      actorId: actor.uid,
      actorEmail: actor.email,
      note: 'Created initial draft',
      createdAt: now,
    });
    this.appendAudit(actor, 'CONTENT_DRAFT_CREATED', 'content', id, `Created draft "${record.title}".`);
    return structuredClone(record);
  }

  updateDraft(
    actor: ActorContext,
    id: string,
    patch: Partial<ContentRecord> & { expectedRevision: number }
  ): ContentRecord {
    const current = this.drafts.get(id);
    if (!current) {
      throw new DomainError(404, 'CONTENT_NOT_FOUND', 'Content record not found.');
    }
    const revCheck = checkRevisionPrecondition(current.revision, patch.expectedRevision);
    if (!revCheck.ok) {
      throw new DomainError(409, 'REVISION_CONFLICT', revCheck.reason);
    }

    // Editors cannot self-approve publication status
    const nextApprovalStatus =
      actor.role === 'administrator' && patch.approvalStatus
        ? patch.approvalStatus
        : current.approvalStatus;

    const now = new Date().toISOString();
    const nextRevision = current.revision + 1;
    const updated: ContentRecord = {
      ...current,
      title: patch.title ?? current.title,
      summary: patch.summary ?? current.summary,
      slug: patch.slug ?? current.slug,
      category: patch.category ?? current.category,
      legalEntityAttribution: patch.legalEntityAttribution ?? current.legalEntityAttribution,
      blocks: patch.blocks ?? current.blocks,
      seoTitle: patch.seoTitle ?? current.seoTitle,
      seoDescription: patch.seoDescription ?? current.seoDescription,
      mediaId: patch.mediaId ?? current.mediaId,
      provenanceIds: patch.provenanceIds ?? current.provenanceIds,
      approvalStatus: nextApprovalStatus,
      status: patch.status === 'in_review' ? 'in_review' : 'draft',
      revision: nextRevision,
      updatedAt: now,
      editorId: actor.uid,
    };
    this.drafts.set(id, updated);
    this.revisions.push({
      id: `rev-${crypto.randomUUID().slice(0, 10)}`,
      contentId: id,
      revision: nextRevision,
      snapshot: structuredClone(updated),
      actorId: actor.uid,
      actorEmail: actor.email,
      note: `Updated draft to revision ${nextRevision}`,
      createdAt: now,
    });
    this.appendAudit(
      actor,
      'CONTENT_DRAFT_UPDATED',
      'content',
      id,
      `Updated "${updated.title}" (rev ${nextRevision}).`
    );
    return structuredClone(updated);
  }

  async publishDraft(
    actor: ActorContext,
    id: string,
    expectedRevision: number,
    note?: string
  ): Promise<{ record: ContentRecord; cacheInvalidated: boolean; cacheWarning?: string }> {
    const current = this.drafts.get(id);
    if (!current) {
      throw new DomainError(404, 'CONTENT_NOT_FOUND', 'Content record not found.');
    }
    const revCheck = checkRevisionPrecondition(current.revision, expectedRevision);
    if (!revCheck.ok) {
      throw new DomainError(409, 'REVISION_CONFLICT', revCheck.reason);
    }

    const pubCheck = validatePublicationPreconditions(
      current,
      this.settings.companyApprovalMode
    );
    if (!pubCheck.ok) {
      throw new DomainError(422, 'PUBLICATION_PRECONDITION_FAILED', pubCheck.reason);
    }

    const now = new Date().toISOString();
    const nextRevision = current.revision + 1;
    const publishedRecord: ContentRecord = {
      ...current,
      status: 'published',
      revision: nextRevision,
      updatedAt: now,
      publishedAt: now,
      editorId: actor.uid,
    };

    // Transactional state update
    this.drafts.set(id, structuredClone(publishedRecord));
    this.published.set(id, structuredClone(publishedRecord));
    this.revisions.push({
      id: `rev-${crypto.randomUUID().slice(0, 10)}`,
      contentId: id,
      revision: nextRevision,
      snapshot: structuredClone(publishedRecord),
      actorId: actor.uid,
      actorEmail: actor.email,
      note: note || `Published revision ${nextRevision}`,
      createdAt: now,
    });
    this.appendAudit(
      actor,
      'CONTENT_PUBLISHED',
      'content',
      id,
      `Published "${publishedRecord.title}" (rev ${nextRevision}).`
    );

    // Cache invalidation is handled honestly after DB commit
    let cacheInvalidated = true;
    let cacheWarning: string | undefined;
    try {
      if (this.cacheInvalidator) {
        await this.cacheInvalidator();
      }
      this.settings.cacheLastInvalidatedAt = now;
      this.settings.cacheInvalidationPending = false;
    } catch {
      cacheInvalidated = false;
      this.settings.cacheInvalidationPending = true;
      cacheWarning =
        'Publication succeeded and was committed, but public cache invalidation failed. Retry cache invalidation from settings.';
    }

    return { record: structuredClone(publishedRecord), cacheInvalidated, cacheWarning };
  }

  restoreRevision(
    actor: ActorContext,
    id: string,
    targetRevision: number,
    expectedRevision: number,
    note?: string
  ): ContentRecord {
    const current = this.drafts.get(id);
    if (!current) {
      throw new DomainError(404, 'CONTENT_NOT_FOUND', 'Content record not found.');
    }
    const revCheck = checkRevisionPrecondition(current.revision, expectedRevision);
    if (!revCheck.ok) {
      throw new DomainError(409, 'REVISION_CONFLICT', revCheck.reason);
    }
    const target = this.revisions.find(
      (r) => r.contentId === id && r.revision === targetRevision
    );
    if (!target) {
      throw new DomainError(404, 'REVISION_NOT_FOUND', `Revision ${targetRevision} not found.`);
    }

    const now = new Date().toISOString();
    const nextRevision = current.revision + 1;
    const restored: ContentRecord = {
      ...structuredClone(target.snapshot),
      id,
      revision: nextRevision,
      status: 'draft',
      updatedAt: now,
      editorId: actor.uid,
    };
    this.drafts.set(id, restored);
    this.revisions.push({
      id: `rev-${crypto.randomUUID().slice(0, 10)}`,
      contentId: id,
      revision: nextRevision,
      snapshot: structuredClone(restored),
      actorId: actor.uid,
      actorEmail: actor.email,
      note: note || `Restored content from revision ${targetRevision}`,
      createdAt: now,
    });
    this.appendAudit(
      actor,
      'CONTENT_REVISION_RESTORED',
      'content',
      id,
      `Restored "${restored.title}" from rev ${targetRevision} into new rev ${nextRevision}.`
    );
    return structuredClone(restored);
  }

  archiveContent(actor: ActorContext, id: string): ContentRecord {
    const current = this.drafts.get(id);
    if (!current) {
      throw new DomainError(404, 'CONTENT_NOT_FOUND', 'Content record not found.');
    }
    const now = new Date().toISOString();
    const archived: ContentRecord = {
      ...current,
      status: 'archived',
      revision: current.revision + 1,
      updatedAt: now,
      editorId: actor.uid,
    };
    this.drafts.set(id, archived);
    this.published.delete(id);
    this.appendAudit(
      actor,
      'CONTENT_ARCHIVED',
      'content',
      id,
      `Archived "${archived.title}".`
    );
    return structuredClone(archived);
  }

  // Enquiries
  submitEnquiry(input: {
    contactName: string;
    organization: string;
    professionalRole: string;
    email: string;
    telephone?: string;
    category: string;
    relatedSolution?: string;
    message: string;
    privacyAcknowledged: true;
    demoMode: boolean;
    idempotencyKey: string;
  }): { enquiry: EnquiryRecord; deduplicated: boolean } {
    if (!input.demoMode && !this.settings.liveFormsEnabled) {
      throw new DomainError(
        403,
        'LIVE_SUBMISSIONS_DISABLED',
        'Live enquiry submission is disabled until official company authorization and privacy policies are finalized. Switch to Synthetic Demonstration Mode to test the workflow.'
      );
    }

    if (this.mode === 'production' && input.demoMode) {
      throw new DomainError(
        403,
        'DEMO_MODE_DISABLED',
        'Synthetic demonstration submissions are disabled in production.'
      );
    }

    const existingId = this.enquiryIdempotency.get(input.idempotencyKey);
    if (existingId) {
      const existing = this.enquiries.get(existingId);
      if (existing) {
        return { enquiry: structuredClone(existing), deduplicated: true };
      }
    }

    const now = new Date().toISOString();
    const id = `enq-${crypto.randomUUID().slice(0, 12)}`;
    const referenceCode = generateOpaqueReference('ENQ', crypto.randomBytes(6).toString('hex'));
    const record: EnquiryRecord = {
      id,
      referenceCode,
      idempotencyKey: input.idempotencyKey,
      contactName: input.contactName,
      organization: input.organization,
      professionalRole: input.professionalRole,
      email: input.email,
      telephone: input.telephone || undefined,
      category: input.category,
      relatedSolution: input.relatedSolution || undefined,
      message: input.message,
      privacyAcknowledged: true,
      isDemoSubmission: input.demoMode,
      status: 'received',
      notes: [],
      createdAt: now,
      updatedAt: now,
    };

    this.enquiries.set(id, record);
    this.enquiryIdempotency.set(input.idempotencyKey, id);
    this.appendAudit(
      { uid: 'public-gateway', email: 'gateway@system', role: 'visitor' },
      'ENQUIRY_RECEIVED',
      'enquiry',
      id,
      `Recorded ${record.isDemoSubmission ? 'demo ' : ''}enquiry ${record.referenceCode} (${record.category}).`
    );
    return { enquiry: structuredClone(record), deduplicated: false };
  }

  listEnquiries(filters?: { status?: string; category?: string; search?: string }): EnquiryRecord[] {
    let items = Array.from(this.enquiries.values());
    if (filters?.status && filters.status !== 'all') {
      items = items.filter((e) => e.status === filters.status);
    }
    if (filters?.category && filters.category !== 'all') {
      items = items.filter((e) => e.category === filters.category);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase().trim();
      items = items.filter(
        (e) =>
          e.referenceCode.toLowerCase().includes(q) ||
          e.organization.toLowerCase().includes(q) ||
          e.contactName.toLowerCase().includes(q)
      );
    }
    return items
      .map((e) => structuredClone(e))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  updateEnquiry(
    actor: ActorContext,
    id: string,
    patch: { status?: EnquiryStatus; note?: string }
  ): EnquiryRecord {
    const current = this.enquiries.get(id);
    if (!current) {
      throw new DomainError(404, 'ENQUIRY_NOT_FOUND', 'Enquiry record not found.');
    }
    if (patch.status && !canTransitionEnquiryStatus(current.status, patch.status)) {
      throw new DomainError(
        422,
        'INVALID_STATUS_TRANSITION',
        `Cannot transition enquiry from "${current.status}" to "${patch.status}".`
      );
    }
    const nextNotes = patch.note
      ? [...current.notes, `[${new Date().toISOString().slice(0, 10)}] ${patch.note}`]
      : current.notes;
    const updated: EnquiryRecord = {
      ...current,
      status: patch.status ?? current.status,
      notes: nextNotes,
      updatedAt: new Date().toISOString(),
    };
    this.enquiries.set(id, updated);
    this.appendAudit(
      actor,
      'ENQUIRY_UPDATED',
      'enquiry',
      id,
      `Updated enquiry ${updated.referenceCode} status to "${updated.status}".`
    );
    return structuredClone(updated);
  }

  deleteEnquiry(actor: ActorContext, id: string): void {
    const existing = this.enquiries.get(id);
    if (!existing) {
      throw new DomainError(404, 'ENQUIRY_NOT_FOUND', 'Enquiry record not found.');
    }
    this.enquiries.delete(id);
    this.enquiryIdempotency.delete(existing.idempotencyKey);
    this.appendAudit(
      actor,
      'ENQUIRY_DELETED',
      'enquiry',
      id,
      `Deleted enquiry ${existing.referenceCode} under retention policy.`
    );
  }

  // Careers & Applications
  listAllJobs(): JobVacancy[] {
    return Array.from(this.jobs.values())
      .map((j) => structuredClone(j))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  createJob(
    actor: ActorContext,
    input: Omit<JobVacancy, 'id' | 'createdAt' | 'updatedAt'>
  ): JobVacancy {
    for (const existing of this.jobs.values()) {
      if (existing.slug === input.slug) {
        throw new DomainError(409, 'SLUG_CONFLICT', `A vacancy with slug "${input.slug}" exists.`);
      }
    }
    const now = new Date().toISOString();
    const id = `job-${crypto.randomUUID().slice(0, 12)}`;
    const job: JobVacancy = { ...input, id, createdAt: now, updatedAt: now };
    this.jobs.set(id, job);
    this.appendAudit(actor, 'VACANCY_CREATED', 'job', id, `Created vacancy "${job.title}".`);
    return structuredClone(job);
  }

  updateJob(actor: ActorContext, id: string, patch: Partial<JobVacancy>): JobVacancy {
    const existing = this.jobs.get(id);
    if (!existing) {
      throw new DomainError(404, 'VACANCY_NOT_FOUND', 'Vacancy not found.');
    }
    const updated: JobVacancy = {
      ...existing,
      ...patch,
      id,
      updatedAt: new Date().toISOString(),
    };
    this.jobs.set(id, updated);
    this.appendAudit(
      actor,
      'VACANCY_UPDATED',
      'job',
      id,
      `Updated vacancy "${updated.title}" (status: ${updated.vacancyStatus}).`
    );
    return structuredClone(updated);
  }

  submitApplication(input: {
    jobId: string;
    applicantName: string;
    email: string;
    telephone?: string;
    currentLocation: string;
    yearsExperience: number;
    professionalSummary: string;
    portfolioUrl?: string;
    adultConfirmed: true;
    privacyAcknowledged: true;
    demoMode: boolean;
    idempotencyKey: string;
  }): { application: JobApplicationRecord; deduplicated: boolean } {
    const job = this.jobs.get(input.jobId);
    if (!job) {
      throw new DomainError(404, 'VACANCY_NOT_FOUND', 'The selected vacancy does not exist.');
    }
    if (job.vacancyStatus !== 'open') {
      throw new DomainError(
        422,
        'VACANCY_CLOSED',
        'Applications cannot be submitted because this vacancy is not currently open.'
      );
    }

    if (!input.demoMode && !this.settings.liveFormsEnabled) {
      throw new DomainError(
        403,
        'LIVE_SUBMISSIONS_DISABLED',
        'Live career application collection is disabled until official company authorization and privacy policies are finalized. Switch to Synthetic Demonstration Mode to test.'
      );
    }

    if (this.mode === 'production' && input.demoMode) {
      throw new DomainError(
        403,
        'DEMO_MODE_DISABLED',
        'Synthetic demonstration submissions are disabled in production.'
      );
    }

    const existingId = this.applicationIdempotency.get(input.idempotencyKey);
    if (existingId) {
      const existing = this.applications.get(existingId);
      if (existing) {
        return { application: structuredClone(existing), deduplicated: true };
      }
    }

    const now = new Date().toISOString();
    const id = `app-${crypto.randomUUID().slice(0, 12)}`;
    const referenceCode = generateOpaqueReference('APP', crypto.randomBytes(6).toString('hex'));
    const record: JobApplicationRecord = {
      id,
      referenceCode,
      idempotencyKey: input.idempotencyKey,
      jobId: job.id,
      jobTitle: job.title,
      applicantName: input.applicantName,
      email: input.email,
      telephone: input.telephone || undefined,
      currentLocation: input.currentLocation,
      yearsExperience: input.yearsExperience,
      professionalSummary: input.professionalSummary,
      portfolioUrl: input.portfolioUrl || undefined,
      adultConfirmed: true,
      privacyAcknowledged: true,
      isDemoSubmission: input.demoMode,
      status: 'submitted',
      notes: [],
      createdAt: now,
      updatedAt: now,
    };
    this.applications.set(id, record);
    this.applicationIdempotency.set(input.idempotencyKey, id);
    this.appendAudit(
      { uid: 'public-gateway', email: 'gateway@system', role: 'visitor' },
      'APPLICATION_SUBMITTED',
      'application',
      id,
      `Recorded ${record.isDemoSubmission ? 'demo ' : ''}application ${record.referenceCode} for "${job.title}".`
    );
    return { application: structuredClone(record), deduplicated: false };
  }

  listApplications(filters?: { status?: string; jobId?: string }): JobApplicationRecord[] {
    let items = Array.from(this.applications.values());
    if (filters?.status && filters.status !== 'all') {
      items = items.filter((a) => a.status === filters.status);
    }
    if (filters?.jobId && filters.jobId !== 'all') {
      items = items.filter((a) => a.jobId === filters.jobId);
    }
    return items
      .map((a) => structuredClone(a))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  updateApplication(
    actor: ActorContext,
    id: string,
    patch: { status?: ApplicationStatus; note?: string }
  ): JobApplicationRecord {
    const current = this.applications.get(id);
    if (!current) {
      throw new DomainError(404, 'APPLICATION_NOT_FOUND', 'Application record not found.');
    }
    if (patch.status && !canTransitionApplicationStatus(current.status, patch.status)) {
      throw new DomainError(
        422,
        'INVALID_STATUS_TRANSITION',
        `Cannot transition application from "${current.status}" to "${patch.status}".`
      );
    }
    const nextNotes = patch.note
      ? [...current.notes, `[${new Date().toISOString().slice(0, 10)}] ${patch.note}`]
      : current.notes;
    const updated: JobApplicationRecord = {
      ...current,
      status: patch.status ?? current.status,
      notes: nextNotes,
      updatedAt: new Date().toISOString(),
    };
    this.applications.set(id, updated);
    this.appendAudit(
      actor,
      'APPLICATION_UPDATED',
      'application',
      id,
      `Updated application ${updated.referenceCode} status to "${updated.status}".`
    );
    return structuredClone(updated);
  }

  deleteApplication(actor: ActorContext, id: string): void {
    const existing = this.applications.get(id);
    if (!existing) {
      throw new DomainError(404, 'APPLICATION_NOT_FOUND', 'Application record not found.');
    }
    this.applications.delete(id);
    this.applicationIdempotency.delete(existing.idempotencyKey);
    this.appendAudit(
      actor,
      'APPLICATION_DELETED',
      'application',
      id,
      `Deleted application ${existing.referenceCode} under retention policy.`
    );
  }

  // Media
  listMedia(): MediaAsset[] {
    return Array.from(this.media.values()).map((m) => structuredClone(m));
  }

  updateMedia(actor: ActorContext, id: string, patch: Partial<MediaAsset>): MediaAsset {
    const existing = this.media.get(id);
    if (!existing) {
      throw new DomainError(404, 'MEDIA_NOT_FOUND', 'Media asset not found.');
    }
    const updated: MediaAsset = { ...existing, ...patch, id };
    this.media.set(id, updated);
    this.appendAudit(actor, 'MEDIA_UPDATED', 'media', id, `Updated media metadata for "${updated.title}".`);
    return structuredClone(updated);
  }

  // Settings & Audit & Overview
  updateSettings(
    actor: ActorContext,
    patch: { companyApprovalMode?: 'preview_concept' | 'approved_production'; liveFormsEnabled?: boolean }
  ): SiteSettings {
    this.settings = {
      ...this.settings,
      companyApprovalMode: patch.companyApprovalMode ?? this.settings.companyApprovalMode,
      liveFormsEnabled: patch.liveFormsEnabled ?? this.settings.liveFormsEnabled,
      updatedAt: new Date().toISOString(),
      updatedBy: actor.email,
    };
    this.appendAudit(
      actor,
      'SETTINGS_UPDATED',
      'settings',
      'global',
      `Updated governance settings (mode: ${this.settings.companyApprovalMode}, liveForms: ${this.settings.liveFormsEnabled}).`
    );
    return structuredClone(this.settings);
  }

  async retryCacheInvalidation(actor: ActorContext): Promise<SiteSettings> {
    if (this.cacheInvalidator) {
      await this.cacheInvalidator();
    }
    this.settings = {
      ...this.settings,
      cacheLastInvalidatedAt: new Date().toISOString(),
      cacheInvalidationPending: false,
    };
    this.appendAudit(actor, 'CACHE_INVALIDATED', 'cache', 'public', 'Retried public cache invalidation.');
    return structuredClone(this.settings);
  }

  listAuditLogs(limit = 100): AuditLogEntry[] {
    return this.auditLogs.slice(0, limit).map((a) => structuredClone(a));
  }

  getOverviewMetrics() {
    return {
      institutionsCount: this.institutions.size,
      solutionsCount: this.solutions.size,
      projectsCount: this.projects.size,
      insightsCount: this.insights.size,
      draftsCount: this.drafts.size,
      publishedCount: this.published.size,
      enquiriesCount: this.enquiries.size,
      openVacanciesCount: Array.from(this.jobs.values()).filter((j) => j.vacancyStatus === 'open')
        .length,
      applicationsCount: this.applications.size,
      staffCount: this.staff.size,
      recentAudit: this.listAuditLogs(8),
    };
  }

  // Admin catalog lists
  listInstitutions(): InstitutionProfile[] {
    return Array.from(this.institutions.values()).map((i) => structuredClone(i));
  }

  listSolutions(): SolutionProfile[] {
    return Array.from(this.solutions.values()).map((s) => structuredClone(s));
  }

  listInsights(): InsightItem[] {
    return Array.from(this.insights.values()).map((i) => structuredClone(i));
  }

  private appendAudit(
    actor: ActorContext,
    action: string,
    targetType: string,
    targetId: string,
    summary: string
  ): void {
    this.auditLogs.unshift({
      id: `audit-${crypto.randomUUID().slice(0, 12)}`,
      actorId: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action,
      targetType,
      targetId,
      summary,
      createdAt: new Date().toISOString(),
    });
    if (this.auditLogs.length > 500) {
      this.auditLogs.length = 500;
    }
  }
}
