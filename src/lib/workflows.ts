import type {
  ApplicationStatus,
  ContentRecord,
  EnquiryStatus,
  StaffMember,
  StaffRole,
  VerificationStatus,
} from '../types/domain.js';

const ENQUIRY_TRANSITIONS: Record<EnquiryStatus, EnquiryStatus[]> = {
  received: ['under_review', 'contacted', 'archived'],
  under_review: ['contacted', 'resolved', 'archived'],
  contacted: ['resolved', 'archived'],
  resolved: ['archived'],
  archived: [],
};

const APPLICATION_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  submitted: ['shortlisted', 'interviewing', 'closed', 'archived'],
  shortlisted: ['interviewing', 'closed', 'archived'],
  interviewing: ['closed', 'archived'],
  closed: ['archived'],
  archived: [],
};

export function canTransitionEnquiryStatus(from: EnquiryStatus, to: EnquiryStatus): boolean {
  if (from === to) return true;
  return ENQUIRY_TRANSITIONS[from].includes(to);
}

export function canTransitionApplicationStatus(
  from: ApplicationStatus,
  to: ApplicationStatus
): boolean {
  if (from === to) return true;
  return APPLICATION_TRANSITIONS[from].includes(to);
}

export type AdminCapability =
  | 'draft:read'
  | 'draft:write'
  | 'content:publish'
  | 'content:restore'
  | 'content:archive'
  | 'enquiries:manage'
  | 'careers:manage'
  | 'applications:manage'
  | 'media:manage'
  | 'staff:manage'
  | 'audit:read'
  | 'settings:manage';

const ROLE_CAPABILITIES: Record<StaffRole, Set<AdminCapability>> = {
  visitor: new Set(),
  editor: new Set(['draft:read', 'draft:write']),
  administrator: new Set([
    'draft:read',
    'draft:write',
    'content:publish',
    'content:restore',
    'content:archive',
    'enquiries:manage',
    'careers:manage',
    'applications:manage',
    'media:manage',
    'staff:manage',
    'audit:read',
    'settings:manage',
  ]),
};

export function hasCapability(role: StaffRole, capability: AdminCapability): boolean {
  return ROLE_CAPABILITIES[role].has(capability);
}

export function checkRevisionPrecondition(
  currentRevision: number,
  expectedRevision: number
): { ok: true } | { ok: false; reason: string } {
  if (currentRevision !== expectedRevision) {
    return {
      ok: false,
      reason: `Revision conflict: current revision is ${currentRevision}, expected ${expectedRevision}. Reload before saving.`,
    };
  }
  return { ok: true };
}

export function validatePublicationPreconditions(
  record: Pick<ContentRecord, 'title' | 'summary' | 'slug' | 'approvalStatus' | 'provenanceIds'>,
  companyApprovalMode: 'preview_concept' | 'approved_production'
): { ok: true } | { ok: false; reason: string } {
  if (!record.title.trim() || !record.summary.trim() || !record.slug.trim()) {
    return { ok: false, reason: 'Content must have a valid title, summary, and slug.' };
  }

  const allowedStatuses: VerificationStatus[] =
    companyApprovalMode === 'approved_production'
      ? ['approved']
      : ['approved', 'source_verified'];

  if (!allowedStatuses.includes(record.approvalStatus)) {
    return {
      ok: false,
      reason:
        companyApprovalMode === 'approved_production'
          ? 'Production publication requires approvalStatus to be "approved".'
          : 'Publication requires approvalStatus to be at least "source_verified" or "approved".',
    };
  }

  if (record.provenanceIds.length === 0) {
    return {
      ok: false,
      reason: 'At least one content provenance record must be linked before publishing.',
    };
  }

  return { ok: true };
}

export function canModifyStaffMember(
  allStaff: StaffMember[],
  targetUid: string,
  nextRole?: 'editor' | 'administrator',
  nextActive?: boolean
): { ok: true } | { ok: false; reason: string } {
  const target = allStaff.find((s) => s.uid === targetUid);
  if (!target) {
    return { ok: false, reason: 'Target staff member not found.' };
  }

  const wasActiveAdmin = target.role === 'administrator' && target.active;
  const willBeActiveAdmin =
    (nextRole ?? target.role) === 'administrator' && (nextActive ?? target.active);

  if (wasActiveAdmin && !willBeActiveAdmin) {
    const activeAdminCount = allStaff.filter(
      (s) => s.role === 'administrator' && s.active
    ).length;
    if (activeAdminCount <= 1) {
      return {
        ok: false,
        reason: 'Cannot remove or demote the last active administrator.',
      };
    }
  }

  return { ok: true };
}

export function generateOpaqueReference(prefix: 'ENQ' | 'APP', randomHex: string): string {
  const clean = randomHex.replace(/[^a-fA-F0-9]/g, '').toUpperCase().slice(0, 8);
  return `STF-${prefix}-${clean.padEnd(8, '0')}`;
}
