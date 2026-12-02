import React, { useEffect, useState } from 'react';
import { useThreePreferences } from '../../context/ThreePreferencesContext';

export function HeroOrbitalSculpture() {
  const { shouldRender3D } = useThreePreferences();
  const [SceneComp, setSceneComp] = useState<React.ComponentType<{
    onContextFailed: () => void;
  }> | null>(null);
  const [contextFailed, setContextFailed] = useState(false);

  useEffect(() => {
    if (!shouldRender3D || contextFailed) return undefined;
    let cancelled = false;
    import('./HeroSculptureScene')
      .then((mod) => {
        if (!cancelled) {
          setSceneComp(() => mod.default);
        }
      })
      .catch(() => {
        if (!cancelled) setContextFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [shouldRender3D, contextFailed]);

  const show3D = shouldRender3D && !contextFailed && SceneComp !== null;

  return (
    <div className="relative w-full aspect-square max-w-[440px] mx-auto select-none">
      {/* Static Accessible Orbital Fallback SVG (visible on SSR, reduced motion, 3D Off, or until WebGL mounts) */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
          show3D ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        aria-hidden={show3D}
      >
        <svg
          viewBox="0 0 420 420"
          className="w-full h-full"
          role="img"
          aria-label="Stemfield concentric orbital precision emblem"
        >
          <defs>
            <radialGradient id="sf-hero-orb" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#37B88A" />
              <stop offset="55%" stopColor="#0D7452" />
              <stop offset="100%" stopColor="#091F1A" />
            </radialGradient>
          </defs>
          <circle
            cx="210"
            cy="210"
            r="175"
            fill="none"
            stroke="rgba(197, 166, 107, 0.32)"
            strokeWidth="1.2"
          />
          <ellipse
            cx="210"
            cy="210"
            rx="154"
            ry="68"
            transform="rotate(-24 210 210)"
            fill="none"
            stroke="rgba(197, 166, 107, 0.58)"
            strokeWidth="1.4"
          />
          <ellipse
            cx="210"
            cy="210"
            rx="154"
            ry="68"
            transform="rotate(32 210 210)"
            fill="none"
            stroke="rgba(55, 184, 138, 0.45)"
            strokeWidth="1.4"
          />
          <circle cx="210" cy="210" r="56" fill="url(#sf-hero-orb)" stroke="#C5A66B" strokeWidth="1.6" />
          <polygon
            points="210,162 252,188 236,240 184,240 168,188"
            fill="none"
            stroke="rgba(227, 237, 231, 0.55)"
            strokeWidth="1"
          />
          <circle cx="352" cy="148" r="6" fill="#C5A66B" />
          <circle cx="92" cy="272" r="5.5" fill="#37B88A" />
          <circle cx="210" cy="35" r="5" fill="#C5A66B" />
        </svg>
      </div>

      {/* Live WebGL Canvas Container */}
      {show3D && SceneComp && (
        <div className="absolute inset-0">
          <SceneComp onContextFailed={() => setContextFailed(true)} />
        </div>
      )}
    </div>
  );
}
