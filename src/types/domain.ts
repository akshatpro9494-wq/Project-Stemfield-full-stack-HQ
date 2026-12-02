export type VerificationStatus =
  | 'unverified'
  | 'source_verified'
  | 'approved'
  | 'rejected';

export type ContentStatus = 'draft' | 'in_review' | 'published' | 'archived';

export type ContentType =
  | 'institution'
  | 'solution'
  | 'project'
  | 'article'
  | 'event'
  | 'job'
  | 'page_section';

export type StaffRole = 'visitor' | 'editor' | 'administrator';

export type EnquiryStatus =
  | 'received'
  | 'under_review'
  | 'contacted'
  | 'resolved'
  | 'archived';

export type VacancyStatus = 'draft' | 'open' | 'closed' | 'archived';

export type ApplicationStatus =
  | 'submitted'
  | 'shortlisted'
  | 'interviewing'
  | 'closed'
  | 'archived';

export type EventState = 'upcoming' | 'past' | 'cancelled';

export interface ProvenanceRecord {
  id: string;
  claim: string;
  legalEntity: string;
  sourceUrl: string;
  verificationDate: string;
  verificationStatus: VerificationStatus;
  publicationApproval: VerificationStatus;
  mediaUsagePermission?: string;
  notes?: string;
}

export type StructuredBlock =
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'image'; mediaId: string; caption?: string }
  | { type: 'quotation'; quote: string; attribution: string }
  | { type: 'statistic'; label: string; value: string; sourceNote: string }
  | { type: 'cta'; label: string; href: string; description?: string }
  | { type: 'interactive_module'; moduleId: string; title: string };

export interface MediaAsset {
  id: string;
  path: string;
  webpPath?: string;
  width?: number;
  height?: number;
  title: string;
  altText: string;
  caption: string;
  attribution: string;
  license: string;
  usagePermission: string;
  isIllustrativeConcept: boolean;
  relatedSlugs: string[];
  institution?: string;
  sourceUrl?: string;
  galleryCategory?: string;
  branchTag?: string;
  retrievedDate?: string;
  optimizationStatus?: string;
}

export interface ContentRecord {
  id: string;
  type: ContentType;
  slug: string;
  title: string;
  summary: string;
  category: string;
  legalEntityAttribution: string;
  blocks: StructuredBlock[];
  status: ContentStatus;
  approvalStatus: VerificationStatus;
  revision: number;
  seoTitle: string;
  seoDescription: string;
  mediaId?: string;
  provenanceIds: string[];
  isPreviewFixture: boolean;
  metadata?: Record<string, string | string[] | boolean>;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  editorId: string;
}

export interface ContentRevision {
  id: string;
  contentId: string;
  revision: number;
  snapshot: ContentRecord;
  actorId: string;
  actorEmail: string;
  note: string;
  createdAt: string;
}

export interface InstitutionVerifiedDetails {
  address?: string;
  phones?: string[];
  email?: string;
  affiliationCode?: string;
  facultySummary?: string;
  highlights?: string[];
}

export interface InstitutionProfile {
  id: string;
  slug: string;
  name: string;
  category: string;
  legalEntity: string;
  relationshipNote: string;
  locationLabel: string;
  summary: string;
  overview: string;
  focusAreas: string[];
  externalUrl?: string;
  sourceLabel: string;
  mediaId?: string;
  provenanceIds: string[];
  status: ContentStatus;
  approvalStatus: VerificationStatus;
  isPreviewFixture: boolean;
  verifiedDetails?: InstitutionVerifiedDetails;
}

export interface SolutionProfile {
  id: string;
  slug: string;
  title: string;
  category: string;
  attributionNote: string;
  summary: string;
  overview: string;
  educationalObjectives: string[];
  intendedAudiences: string[];
  implementationApproaches: string[];
  associatedInitiatives: string[];
  relatedSlugs: string[];
  mediaId?: string;
  provenanceIds: string[];
  status: ContentStatus;
  approvalStatus: VerificationStatus;
  isPreviewFixture: boolean;
}

export type InteractiveModuleKey =
  | 'robotics-sensing-control'
  | 'aerospace-lift-principles'
  | 'electronic-circuit-logic'
  | 'ai-perception-pipeline'
  | 'mathematical-orbital-geometry';

export interface InnovationProject {
  id: string;
  slug: string;
  title: string;
  category: string;
  isIllustrativeModule: boolean;
  moduleKey?: InteractiveModuleKey;
  summary: string;
  technicalExplanation: string;
  learningOutcomes: string[];
  galleryMediaIds: string[];
  relatedSlugs: string[];
  provenanceIds: string[];
  status: ContentStatus;
  approvalStatus: VerificationStatus;
  isPreviewFixture: boolean;
}

export interface InsightItem {
  id: string;
  slug: string;
  kind: 'article' | 'event' | 'announcement';
  title: string;
  category: string;
  summary: string;
  blocks: StructuredBlock[];
  publishedAt: string;
  eventDate?: string;
  eventVenue?: string;
  eventState?: EventState;
  mediaId?: string;
  relatedSlugs: string[];
  provenanceIds: string[];
  status: ContentStatus;
  approvalStatus: VerificationStatus;
  isPreviewFixture: boolean;
}

export interface JobVacancy {
  id: string;
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  summary: string;
  responsibilities: string[];
  qualifications: string[];
  vacancyStatus: VacancyStatus;
  approvalStatus: VerificationStatus;
  isPreviewFixture: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryRecord {
  id: string;
  referenceCode: string;
  idempotencyKey: string;
  contactName: string;
  organization: string;
  professionalRole: string;
  email: string;
  telephone?: string;
  category: string;
  relatedSolution?: string;
  message: string;
  privacyAcknowledged: boolean;
  isDemoSubmission: boolean;
  status: EnquiryStatus;
  notes: string[];
  createdAt: string;
  updatedAt: string;
}

export interface JobApplicationRecord {
  id: string;
  referenceCode: string;
  idempotencyKey: string;
  jobId: string;
  jobTitle: string;
  applicantName: string;
  email: string;
  telephone?: string;
  currentLocation: string;
  yearsExperience: number;
  professionalSummary: string;
  portfolioUrl?: string;
  adultConfirmed: boolean;
  privacyAcknowledged: boolean;
  isDemoSubmission: boolean;
  status: ApplicationStatus;
  notes: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StaffMember {
  uid: string;
  email: string;
  displayName: string;
  role: 'editor' | 'administrator';
  active: boolean;
  isDemoStaff?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorEmail: string;
  actorRole: StaffRole;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface SiteSettings {
  id: string;
  companyApprovalMode: 'preview_concept' | 'approved_production';
  liveFormsEnabled: boolean;
  cacheLastInvalidatedAt: string;
  cacheInvalidationPending: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface SearchResultItem {
  id: string;
  type: 'institution' | 'solution' | 'project' | 'article' | 'event' | 'job' | 'corporate';
  title: string;
  category: string;
  snippet: string;
  href: string;
  score: number;
  isPreviewFixture: boolean;
}

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  requestId: string;
}

export interface ApiError {
  ok: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  requestId: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
