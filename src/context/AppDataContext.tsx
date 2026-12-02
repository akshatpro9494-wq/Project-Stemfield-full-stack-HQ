import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/apiClient';
import { testFirestoreConnection } from '../lib/firebaseClient';
import type {
  ContentRecord,
  InnovationProject,
  InsightItem,
  InstitutionProfile,
  JobVacancy,
  MediaAsset,
  SolutionProfile,
  StaffMember,
} from '../types/domain';

export interface PublicSnapshot {
  institutions: InstitutionProfile[];
  solutions: SolutionProfile[];
  projects: InnovationProject[];
  insights: InsightItem[];
  jobs: JobVacancy[];
  publishedContent: ContentRecord[];
  media: MediaAsset[];
  settings: {
    companyApprovalMode: 'preview_concept' | 'approved_production';
    liveFormsEnabled: boolean;
    publicDemoReadOnly?: boolean;
  };
}

export interface AuthSessionState {
  loaded: boolean;
  authenticated: boolean;
  isDemoSession: boolean;
  staff: StaffMember | null;
  demoLoginAvailable: boolean;
  firstAdminProvisioningRequired: boolean;
}

interface AppDataContextValue {
  snapshot: PublicSnapshot;
  refreshPublicSnapshot: () => Promise<void>;
  authState: AuthSessionState;
  refreshAuthSession: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({
  initialSnapshot,
  children,
}: {
  initialSnapshot: PublicSnapshot;
  children: React.ReactNode;
}) {
  const [snapshot, setSnapshot] = useState<PublicSnapshot>(initialSnapshot);
  const [authState, setAuthState] = useState<AuthSessionState>({
    loaded: false,
    authenticated: false,
    isDemoSession: false,
    staff: null,
    demoLoginAvailable: false,
    firstAdminProvisioningRequired: false,
  });

  const refreshPublicSnapshot = useCallback(async () => {
    const res = await apiRequest<PublicSnapshot>('/api/public/bootstrap');
    if (res.ok) {
      setSnapshot(res.data);
    }
  }, []);

  const refreshAuthSession = useCallback(async () => {
    const res = await apiRequest<{
      authenticated: boolean;
      isDemoSession?: boolean;
      staff: StaffMember | null;
      demoLoginAvailable: boolean;
      firstAdminProvisioningRequired: boolean;
    }>('/api/auth/session');
    if (res.ok) {
      setAuthState({
        loaded: true,
        authenticated: res.data.authenticated,
        isDemoSession: Boolean(res.data.isDemoSession),
        staff: res.data.staff,
        demoLoginAvailable: res.data.demoLoginAvailable,
        firstAdminProvisioningRequired: res.data.firstAdminProvisioningRequired,
      });
    } else {
      setAuthState((prev) => ({ ...prev, loaded: true }));
    }
  }, []);

  useEffect(() => {
    if (!initialSnapshot.settings.publicDemoReadOnly) void testFirestoreConnection();
    void refreshAuthSession();
  }, [refreshAuthSession, initialSnapshot.settings.publicDemoReadOnly]);

  return (
    <AppDataContext.Provider
      value={{
        snapshot,
        refreshPublicSnapshot,
        authState,
        refreshAuthSession,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return ctx;
}
