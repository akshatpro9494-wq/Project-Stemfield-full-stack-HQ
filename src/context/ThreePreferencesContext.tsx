import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

interface ThreePreferencesValue {
  prefersReducedMotion: boolean;
  userDisabled3D: boolean;
  shouldRender3D: boolean;
  setUserDisabled3D: (next: boolean) => void;
  toggleUserDisabled3D: () => void;
}

const ThreePreferencesContext = createContext<ThreePreferencesValue | null>(null);

const STORAGE_KEY = 'sf_disable_3d_scenes';

export function ThreePreferencesProvider({ children }: { children: React.ReactNode }) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [userDisabled3D, setUserDisabled3DState] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'true') setUserDisabled3DState(true);
    } catch {
      // Storage may be restricted in hardened browsing contexts
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const setUserDisabled3D = (next: boolean) => {
    setUserDisabled3DState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage error
      }
    }
  };

  const toggleUserDisabled3D = () => {
    setUserDisabled3D(!userDisabled3D);
  };

  const value = useMemo<ThreePreferencesValue>(
    () => ({
      prefersReducedMotion,
      userDisabled3D,
      shouldRender3D: !prefersReducedMotion && !userDisabled3D,
      setUserDisabled3D,
      toggleUserDisabled3D,
    }),
    [prefersReducedMotion, userDisabled3D]
  );

  return (
    <ThreePreferencesContext.Provider value={value}>
      {children}
    </ThreePreferencesContext.Provider>
  );
}

export function useThreePreferences(): ThreePreferencesValue {
  const ctx = useContext(ThreePreferencesContext);
  if (!ctx) {
    return {
      prefersReducedMotion: false,
      userDisabled3D: false,
      shouldRender3D: true,
      setUserDisabled3D: () => {},
      toggleUserDisabled3D: () => {},
    };
  }
  return ctx;
}
