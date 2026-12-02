import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { InstitutionProfile } from '../../types/domain';
import { useThreePreferences } from '../../context/ThreePreferencesContext';
import type { EcosystemNodeSpec } from './EcosystemNetworkScene';

const NODE_COLORS = ['#0D7452', '#37B88A', '#1B8F6A', '#2B6E59', '#0B5A40'];

export function EcosystemNetwork3D({
  institutions,
  onNavigate,
}: {
  institutions: InstitutionProfile[];
  onNavigate?: () => void;
}) {
  const { shouldRender3D } = useThreePreferences();
  const [selectedSlug, setSelectedSlug] = useState<string>(
    institutions[0]?.slug ?? 'stemfield-international-school-vijay-nagar'
  );
  const [SceneComp, setSceneComp] = useState<React.ComponentType<{
    nodes: EcosystemNodeSpec[];
    selectedSlug: string;
    onSelectSlug: (slug: string) => void;
    onContextFailed: () => void;
  }> | null>(null);
  const [contextFailed, setContextFailed] = useState(false);

  const nodes = useMemo<EcosystemNodeSpec[]>(
    () => [
      {
        id: 'corporate',
        slug: 'corporate',
        label: 'Stemfield Eduventures Pvt. Ltd.',
        shortTag: 'Corporate Entity',
        color: '#C5A66B',
        isCorporate: true,
      },
      ...institutions.map((inst, idx) => ({
        id: inst.id,
        slug: inst.slug,
        label: inst.name,
        shortTag: inst.category,
        color: NODE_COLORS[idx % NODE_COLORS.length],
      })),
    ],
    [institutions]
  );

  useEffect(() => {
    if (!shouldRender3D || contextFailed) return undefined;
    let cancelled = false;
    import('./EcosystemNetworkScene')
      .then((mod) => {
        if (!cancelled) setSceneComp(() => mod.default);
      })
      .catch(() => {
        if (!cancelled) setContextFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [shouldRender3D, contextFailed]);

  const activeInst =
    institutions.find((inst) => inst.slug === selectedSlug) ?? institutions[0] ?? null;

  const show3D = shouldRender3D && !contextFailed && SceneComp !== null;

  return (
    <div className="rounded-[var(--radius-card)] bg-[#091F1A] border border-[var(--border-on-dark)] text-[var(--fg-on-dark)] overflow-hidden dark-surface">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: 3D Constellation or Accessible Static Constellation SVG */}
        <div className="lg:col-span-7 relative min-h-[340px] lg:min-h-[420px] border-b lg:border-b-0 lg:border-r border-[var(--border-on-dark)]">
          {/* Static Accessible Fallback Constellation SVG */}
          <div
            className={`absolute inset-0 flex items-center justify-center p-6 transition-opacity duration-300 ${
              show3D ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
            aria-hidden={show3D}
          >
            <svg
              viewBox="0 0 520 360"
              className="w-full h-full max-h-[360px]"
              role="img"
              aria-label="Static constellation map showing Stemfield Eduventures corporate entity and associated educational institutions"
            >
              <circle
                cx="260"
                cy="180"
                r="128"
                fill="none"
                stroke="rgba(197, 166, 107, 0.45)"
                strokeWidth="1.2"
              />
              <circle
                cx="260"
                cy="180"
                r="56"
                fill="none"
                stroke="rgba(55, 184, 138, 0.35)"
                strokeWidth="1"
              />
              {institutions.map((inst, i) => {
                const angle = (i / institutions.length) * Math.PI * 2 - Math.PI / 2;
                const x = 260 + Math.cos(angle) * 128;
                const y = 180 + Math.sin(angle) * 128;
                const isSelected = inst.slug === selectedSlug;
                return (
                  <g
                    key={inst.id}
                    onClick={() => setSelectedSlug(inst.slug)}
                    className="cursor-pointer"
                  >
                    <line
                      x1="260"
                      y1="180"
                      x2={x}
                      y2={y}
                      stroke="rgba(55, 184, 138, 0.45)"
                      strokeWidth="1.2"
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 20 : 14}
                      fill={isSelected ? '#37B88A' : '#0D7452'}
                      stroke={isSelected ? '#C5A66B' : '#E3EDE7'}
                      strokeWidth="1.8"
                    />
                    <text
                      x={x}
                      y={y + 34}
                      textAnchor="middle"
                      fill="#FAF9F5"
                      fontSize="10"
                      fontWeight={isSelected ? '700' : '500'}
                    >
                      {inst.name.replace('Stemfield ', '').slice(0, 22)}
                    </text>
                  </g>
                );
              })}
              {/* Corporate Center */}
              <polygon
                points="260,152 288,180 260,208 232,180"
                fill="#C5A66B"
                stroke="#091F1A"
                strokeWidth="2"
              />
              <text
                x="260"
                y="224"
                textAnchor="middle"
                fill="#D5B97B"
                fontSize="10"
                fontWeight="700"
              >
                Eduventures Pvt. Ltd.
              </text>
            </svg>
          </div>

          {show3D && SceneComp && (
            <div className="absolute inset-0">
              <SceneComp
                nodes={nodes}
                selectedSlug={selectedSlug}
                onSelectSlug={setSelectedSlug}
                onContextFailed={() => setContextFailed(true)}
              />
            </div>
          )}

          <div className="absolute left-4 bottom-4 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#091F1A]/90 border border-[var(--border-on-dark)] text-[11px] font-semibold text-[#D5B97B]">
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              {show3D ? 'Interactive 3D Constellation · Click Any Node' : 'Accessible Static Map'}
            </span>
          </div>
        </div>

        {/* Right: Synchronized Accessible Controls + Institution Summary */}
        <div className="lg:col-span-5 p-6 lg:p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#D5B97B]">
              Select Ecosystem Entity
            </p>
            <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Ecosystem Institutions">
              {institutions.map((inst) => {
                const active = inst.slug === selectedSlug;
                const shortLabel = inst.name
                  .replace('Stemfield International School — ', 'SIS ')
                  .replace('Stemfield ', '');
                return (
                  <button
                    key={inst.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedSlug(inst.slug)}
                    className={`px-3 py-1.5 rounded-[var(--radius-control)] text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0D7452] border-[#C5A66B] text-white'
                        : 'bg-[#0E2B23] border-[var(--border-on-dark)] text-[#C6D6CE] hover:text-white'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>

            {activeInst && (
              <div className="mt-6 pt-5 border-t border-[var(--border-on-dark)] space-y-3">
                <p className="text-xs font-semibold text-[#37B88A]">{activeInst.category}</p>
                <h3
                  className="text-xl font-bold text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {activeInst.name}
                </h3>
                <p className="text-xs text-[#D5B97B] font-medium">{activeInst.legalEntity}</p>
                <p className="text-sm text-[#C6D6CE] leading-relaxed">{activeInst.summary}</p>
                <p className="text-xs text-[#A3BEB2] leading-relaxed border-l-2 border-[#C5A66B] pl-3">
                  {activeInst.relationshipNote}
                </p>
              </div>
            )}
          </div>

          {activeInst && (
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--border-on-dark)]">
              <Link
                to={`/ecosystem/${activeInst.slug}`}
                onClick={onNavigate}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--radius-control)] bg-white text-[#091F1A] text-xs font-semibold hover:bg-[#E3EDE7] transition-colors"
              >
                <span>Open Institutional Profile</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              {activeInst.externalUrl && (
                <a
                  href={activeInst.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[var(--radius-control)] border border-[var(--border-on-dark)] text-xs font-semibold text-[#C6D6CE] hover:text-white transition-colors"
                >
                  <span>Visit Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
