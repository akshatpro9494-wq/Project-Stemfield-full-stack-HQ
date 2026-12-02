import { z } from 'zod';

export const SlugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens.');

export const SafeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => {
    if (val.startsWith('/')) return !val.startsWith('//');
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'URL must use http:, https:, or a relative path.');

export const StructuredBlockSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('heading'),
    level: z.union([z.literal(2), z.literal(3)]),
    text: z.string().trim().min(1).max(200),
  }),
  z.object({
    type: z.literal('paragraph'),
    text: z.string().trim().min(1).max(4000),
  }),
  z.object({
    type: z.literal('list'),
    items: z.array(z.string().trim().min(1).max(400)).min(1).max(30),
  }),
  z.object({
    type: z.literal('image'),
    mediaId: z.string().trim().min(1).max(128),
    caption: z.string().trim().max(300).optional(),
  }),
  z.object({
    type: z.literal('quotation'),
    quote: z.string().trim().min(1).max(800),
    attribution: z.string().trim().min(1).max(200),
  }),
  z.object({
    type: z.literal('statistic'),
    label: z.string().trim().min(1).max(120),
    value: z.string().trim().min(1).max(60),
    sourceNote: z.string().trim().min(1).max(240),
  }),
  z.object({
    type: z.literal('cta'),
    label: z.string().trim().min(1).max(80),
    href: SafeUrlSchema,
    description: z.string().trim().max(240).optional(),
  }),
  z.object({
    type: z.literal('interactive_module'),
    moduleId: z.string().trim().min(1).max(128),
    title: z.string().trim().min(1).max(160),
  }),
]);

export const ContentDraftCreateSchema = z.object({
  type: z.enum(['institution', 'solution', 'project', 'article', 'event', 'job', 'page_section']),
  slug: SlugSchema,
  title: z.string().trim().min(2).max(180),
  summary: z.string().trim().min(10).max(600),
  category: z.string().trim().min(2).max(80),
  legalEntityAttribution: z.string().trim().min(2).max(180),
  blocks: z.array(StructuredBlockSchema).min(1).max(40),
  approvalStatus: z.enum(['unverified', 'source_verified', 'approved', 'rejected']).default('unverified'),
  seoTitle: z.string().trim().min(2).max(120),
  seoDescription: z.string().trim().min(10).max(320),
  mediaId: z.string().trim().max(128).optional(),
  provenanceIds: z.array(z.string().trim().min(1).max(128)).max(20).default([]),
  isPreviewFixture: z.boolean().default(true),
});

export const ContentDraftUpdateSchema = z.object({
  expectedRevision: z.number().int().min(1),
  type: z.enum(['institution', 'solution', 'project', 'article', 'event', 'job', 'page_section']).optional(),
  slug: SlugSchema.optional(),
  title: z.string().trim().min(2).max(180).optional(),
  summary: z.string().trim().min(10).max(600).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  legalEntityAttribution: z.string().trim().min(2).max(180).optional(),
  blocks: z.array(StructuredBlockSchema).min(1).max(40).optional(),
  approvalStatus: z.enum(['unverified', 'source_verified', 'approved', 'rejected']).optional(),
  seoTitle: z.string().trim().min(2).max(120).optional(),
  seoDescription: z.string().trim().min(10).max(320).optional(),
  mediaId: z.string().trim().max(128).optional(),
  provenanceIds: z.array(z.string().trim().min(1).max(128)).max(20).optional(),
  isPreviewFixture: z.boolean().optional(),
  status: z.enum(['draft', 'in_review']).optional(),
});

export const ContentPublishSchema = z.object({
  expectedRevision: z.number().int().min(1),
  note: z.string().trim().max(300).optional(),
});

export const ContentRestoreSchema = z.object({
  targetRevision: z.number().int().min(1),
  expectedRevision: z.number().int().min(1),
  note: z.string().trim().max(300).optional(),
});

export const EnquirySubmissionSchema = z.object({
  contactName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  organization: z.string().trim().min(2, 'Please enter your institution or organization.').max(160),
  professionalRole: z.string().trim().min(2, 'Please specify your role.').max(100),
  email: z.string().trim().email('Please enter a valid work email address.').max(254),
  telephone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d\s()-]*$/, 'Telephone number contains unsupported characters.')
    .optional()
    .or(z.literal('')),
  category: z.enum([
    'Institutional Partnership',
    'STEM Laboratory Solutions',
    'Curriculum & Educator Development',
    'General Corporate Enquiry',
    'Ecosystem Collaboration',
  ]),
  relatedSolution: z.string().trim().max(120).optional(),
  message: z.string().trim().min(20, 'Please provide at least 20 characters describing your enquiry.').max(3000),
  privacyAcknowledged: z.literal(true, {
    error: 'You must acknowledge the provisional notice before submitting.',
  }),
  demoMode: z.boolean().default(false),
  idempotencyKey: z.string().trim().min(8).max(128),
  botToken: z.string().trim().max(2048).optional(),
});

export const EnquiryUpdateSchema = z.object({
  status: z.enum(['received', 'under_review', 'contacted', 'resolved', 'archived']).optional(),
  note: z.string().trim().min(1).max(1500).optional(),
});

export const VacancyCreateSchema = z.object({
  slug: SlugSchema,
  title: z.string().trim().min(3).max(180),
  department: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  employmentType: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(15).max(600),
  responsibilities: z.array(z.string().trim().min(3).max(300)).min(1).max(20),
  qualifications: z.array(z.string().trim().min(3).max(300)).min(1).max(20),
  vacancyStatus: z.enum(['draft', 'open', 'closed', 'archived']).default('draft'),
  approvalStatus: z.enum(['unverified', 'source_verified', 'approved', 'rejected']).default('unverified'),
  isPreviewFixture: z.boolean().default(true),
});

export const ApplicationSubmissionSchema = z.object({
  jobId: z.string().trim().min(2).max(128),
  applicantName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(254),
  telephone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d\s()-]*$/, 'Telephone number contains unsupported characters.')
    .optional()
    .or(z.literal('')),
  currentLocation: z.string().trim().min(2, 'Please enter your city/region.').max(120),
  yearsExperience: z.coerce.number().int().min(0).max(60),
  professionalSummary: z
    .string()
    .trim()
    .min(30, 'Please summarize your relevant professional experience (minimum 30 characters).')
    .max(3000),
  portfolioUrl: SafeUrlSchema.optional().or(z.literal('')),
  adultConfirmed: z.literal(true, {
    error: 'Applicants must confirm they are 18 years of age or older.',
  }),
  privacyAcknowledged: z.literal(true, {
    error: 'You must acknowledge the application notice.',
  }),
  demoMode: z.boolean().default(false),
  idempotencyKey: z.string().trim().min(8).max(128),
  botToken: z.string().trim().max(2048).optional(),
});

export const ApplicationUpdateSchema = z.object({
  status: z.enum(['submitted', 'shortlisted', 'interviewing', 'closed', 'archived']).optional(),
  note: z.string().trim().min(1).max(1500).optional(),
});

export const StaffCreateSchema = z.object({
  email: z.string().trim().email().max(254),
  displayName: z.string().trim().min(2).max(120),
  role: z.enum(['editor', 'administrator']),
  active: z.boolean().default(true),
});

export const StaffUpdateSchema = z.object({
  displayName: z.string().trim().min(2).max(120).optional(),
  role: z.enum(['editor', 'administrator']).optional(),
  active: z.boolean().optional(),
});

export const MediaUpdateSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  altText: z.string().trim().min(5).max(300).optional(),
  caption: z.string().trim().min(5).max(400).optional(),
  attribution: z.string().trim().min(2).max(200).optional(),
  license: z.string().trim().min(2).max(120).optional(),
  usagePermission: z.string().trim().min(2).max(200).optional(),
});

export const SettingsUpdateSchema = z.object({
  companyApprovalMode: z.enum(['preview_concept', 'approved_production']).optional(),
  liveFormsEnabled: z.boolean().optional(),
});
