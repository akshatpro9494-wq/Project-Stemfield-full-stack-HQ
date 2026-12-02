import fs from 'node:fs';
import path from 'node:path';
import { getApp, getApps, initializeApp, cert, type App } from 'firebase-admin/app';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

interface FirebaseAppletConfig {
  projectId?: string;
  appId?: string;
  apiKey?: string;
  authDomain?: string;
  firestoreDatabaseId?: string;
}

let cachedConfig: FirebaseAppletConfig | null = null;

export function getFirebaseClientConfig(): FirebaseAppletConfig {
  if (cachedConfig) return cachedConfig;
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    try {
      const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as FirebaseAppletConfig;
      if (raw.projectId && raw.projectId !== 'remixed-project-id') {
        cachedConfig = raw;
        return cachedConfig;
      }
    } catch {
      cachedConfig = {};
      return cachedConfig;
    }
  }
  cachedConfig = {};
  return cachedConfig;
}

function getOrInitAdminApp(serviceAccountJson?: string, overrideProjectId?: string): App | null {
  const clientConfig = getFirebaseClientConfig();
  const projectId = overrideProjectId || clientConfig.projectId;
  if (!projectId) return null;

  if (getApps().length > 0) {
    return getApp();
  }

  if (serviceAccountJson && serviceAccountJson.trim().startsWith('{')) {
    const parsed = JSON.parse(serviceAccountJson) as Record<string, string>;
    return initializeApp({
      credential: cert(parsed),
      projectId: parsed.project_id || projectId,
    });
  }

  return initializeApp({ projectId });
}

export async function verifyFirebaseIdToken(
  idToken: string,
  overrideProjectId?: string
): Promise<DecodedIdToken> {
  const app = getOrInitAdminApp(undefined, overrideProjectId);
  if (!app) {
    throw Object.assign(new Error('Firebase project is not configured.'), {
      status: 503,
      code: 'FIREBASE_NOT_CONFIGURED',
      publicMessage: 'Firebase authentication is not configured on this server.',
    });
  }
  const { getAuth } = await import('firebase-admin/auth');
  return getAuth(app).verifyIdToken(idToken, false);
}

export function getAdminFirestoreIfConfigured(
  serviceAccountJson?: string,
  overrideProjectId?: string,
  overrideDatabaseId?: string
): Firestore | null {
  if (!serviceAccountJson || !serviceAccountJson.trim().startsWith('{')) {
    return null;
  }
  const app = getOrInitAdminApp(serviceAccountJson, overrideProjectId);
  if (!app) return null;

  const clientConfig = getFirebaseClientConfig();
  const dbId = overrideDatabaseId || clientConfig.firestoreDatabaseId;
  if (dbId && dbId !== '(default)') {
    return getFirestore(app, dbId);
  }
  return getFirestore(app);
}
