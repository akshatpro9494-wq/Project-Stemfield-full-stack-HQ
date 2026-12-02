import { z } from 'zod';

const BooleanFlagSchema = z
  .enum(['true', 'false', '1', '0', ''])
  .optional()
  .transform((val) => val === 'true' || val === '1');

export const ServerEnvSchema = z.object({
  APP_ENV: z.enum(['development', 'preview', 'production']).default('preview'),
  APP_URL: z.string().url().default('http://localhost:3000'),
  COMPANY_APPROVAL_MODE: z
    .enum(['preview_concept', 'approved_production'])
    .default('preview_concept'),
  LIVE_FORMS_ENABLED: BooleanFlagSchema,
  PUBLIC_DEMO_READ_ONLY: BooleanFlagSchema,
  SESSION_SECRET: z.string().optional().default(''),
  FIRST_ADMIN_PROVISION_TOKEN: z.string().optional().default(''),
  BOT_PROTECTION_PROVIDER: z
    .enum(['none', 'turnstile', 'recaptcha'])
    .default('none'),
  BOT_PROTECTION_SECRET: z.string().optional().default(''),
  FIREBASE_PROJECT_ID: z.string().optional().default(''),
  FIREBASE_FIRESTORE_DATABASE_ID: z.string().optional().default(''),
  FIREBASE_SERVICE_ACCOUNT_JSON: z.string().optional().default(''),
});

export type ServerEnv = z.infer<typeof ServerEnvSchema>;

export interface ProductionReadinessCheck {
  ready: boolean;
  errors: string[];
}

export function validateServerEnv(rawEnv: Record<string, string | undefined>): ServerEnv {
  return ServerEnvSchema.parse({
    APP_ENV: rawEnv.APP_ENV || (rawEnv.NODE_ENV === 'production' ? 'preview' : 'development'),
    APP_URL: rawEnv.APP_URL || 'http://localhost:3000',
    COMPANY_APPROVAL_MODE: rawEnv.COMPANY_APPROVAL_MODE || 'preview_concept',
    LIVE_FORMS_ENABLED: rawEnv.LIVE_FORMS_ENABLED ?? 'false',
    PUBLIC_DEMO_READ_ONLY: rawEnv.PUBLIC_DEMO_READ_ONLY ?? 'false',
    SESSION_SECRET: rawEnv.SESSION_SECRET ?? '',
    FIRST_ADMIN_PROVISION_TOKEN: rawEnv.FIRST_ADMIN_PROVISION_TOKEN ?? '',
    BOT_PROTECTION_PROVIDER: rawEnv.BOT_PROTECTION_PROVIDER || 'none',
    BOT_PROTECTION_SECRET: rawEnv.BOT_PROTECTION_SECRET ?? '',
    FIREBASE_PROJECT_ID: rawEnv.FIREBASE_PROJECT_ID ?? '',
    FIREBASE_FIRESTORE_DATABASE_ID: rawEnv.FIREBASE_FIRESTORE_DATABASE_ID ?? '',
    FIREBASE_SERVICE_ACCOUNT_JSON: rawEnv.FIREBASE_SERVICE_ACCOUNT_JSON ?? '',
  });
}

export function checkProductionConfiguration(env: ServerEnv): ProductionReadinessCheck {
  const errors: string[] = [];

  if (env.APP_ENV === 'production') {
    if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
      errors.push('SESSION_SECRET must be at least 32 characters in production.');
    }
    if (env.COMPANY_APPROVAL_MODE !== 'approved_production') {
      errors.push(
        'COMPANY_APPROVAL_MODE must be set to approved_production before official release.'
      );
    }
    if (env.LIVE_FORMS_ENABLED && env.BOT_PROTECTION_PROVIDER === 'none') {
      errors.push(
        'LIVE_FORMS_ENABLED requires an active BOT_PROTECTION_PROVIDER in production.'
      );
    }
    if (env.LIVE_FORMS_ENABLED && !env.BOT_PROTECTION_SECRET) {
      errors.push('BOT_PROTECTION_SECRET is required when LIVE_FORMS_ENABLED is true.');
    }
    if (!env.FIREBASE_SERVICE_ACCOUNT_JSON && !env.FIREBASE_PROJECT_ID) {
      errors.push(
        'Server-side Firebase project/service account configuration is required in production.'
      );
    }
  }

  return {
    ready: errors.length === 0,
    errors,
  };
}
