import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2, X } from 'lucide-react';
import type { MediaAsset } from '../../types/domain';
import { ResilientImage } from '../../components/ui/Primitives';

export function MediaGallery({
  assets,
  enableFilters = false,
  columns = 2,
}: {
  assets: MediaAsset[];
  enableFilters?: boolean;
  columns?: 2 | 3;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedBranch, setSelectedBranch] = useState<string>('All Branches');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(assets.map((a) => a.galleryCategory).filter((v): v is string => Boolean(v)))
    );
    return ['All', ...cats];
  }, [assets]);

  const branches = useMemo(() => {
    const brs = Array.from(
      new Set(assets.map((a) => a.branchTag).filter((v): v is string => Boolean(v)))
    );
    return ['All Branches', ...brs];
  }, [assets]);

  const filteredAssets = useMemo(() => {
    if (!enableFilters) return assets;
    return assets.filter((a) => {
      const catOk = selectedCategory === 'All' || a.galleryCategory === selectedCategory;
      const brOk = selectedBranch === 'All Branches' || a.branchTag === selectedBranch;
      return catOk && brOk;
    });
  }, [assets, enableFilters, selectedCategory, selectedBranch]);

  useEffect(() => {
    if (activeIndex === null) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null || filteredAssets.length === 0
            ? null
            : (prev + 1) % filteredAssets.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null || filteredAssets.length === 0
            ? null
            : (prev - 1 + filteredAssets.length) % filteredAssets.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filteredAssets.length]);

  useEffect(() => {
    if (activeIndex !== null && activeIndex >= filteredAssets.length) {
      setActiveIndex(null);
    }
  }, [activeIndex, filteredAssets.length]);

  if (assets.length === 0) return null;

  const gridClass =
    columns === 3
      ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
      : 'grid grid-cols-1 md:grid-cols-2 gap-6';

  const currentAsset = activeIndex !== null ? filteredAssets[activeIndex] ?? null : null;

  return (
    <div className="space-y-6">
      {enableFilters && (
        <div className="space-y-3 pb-4 border-b border-[var(--border-hairline)]">
          {categories.length > 2 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Gallery categories">
              {categories.map((cat) => {
                const active = cat === selectedCategory;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-[var(--radius-control)] text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--sf-green)] text-white'
                        : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          {branches.length > 2 && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Campus or branch filter">
              <span className="text-xs font-semibold text-[var(--fg-muted)] mr-1">Branch:</span>
              {branches.map((br) => {
                const active = br === selectedBranch;
                return (
                  <button
                    key={br}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedBranch(br)}
                    className={`min-h-[34px] px-3 py-1 rounded-[var(--radius-control)] text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--sf-obsidian)] text-[var(--fg-on-dark)]'
                        : 'bg-[var(--bg-surface-muted)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
                    }`}
                  >
                    {br}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {filteredAssets.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-sm font-semibold text-[var(--fg-primary)]">
            No authentic photographs match both selected filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedBranch('All Branches');
            }}
            className="mt-3 px-4 py-2 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-xs font-semibold cursor-pointer"
          >
            Reset Gallery Filters
          </button>
        </div>
      ) : (
        <div className={gridClass}>
          {filteredAssets.map((asset, idx) => (
            <div
              key={asset.id}
              className="group rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-3 sf-card-lift"
            >
              <div className="space-y-3">
                <ResilientImage
                  src={asset.path}
                  webpSrc={asset.webpPath}
                  alt={asset.altText}
                  width={asset.width}
                  height={asset.height}
                  zoomOnHover
                  aspectClass="aspect-[16/10]"
                />
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[var(--sf-green)]">
                    <span>{asset.galleryCategory ?? 'Institutional Media'}</span>
                    {asset.branchTag && (
                      <span className="text-[var(--fg-muted)]">{asset.branchTag}</span>
                    )}
                  </div>
                  <h3
                    className="mt-1 text-base font-bold text-[var(--fg-primary)]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {asset.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--fg-secondary)] leading-relaxed">
                    {asset.caption}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                <span className="text-[11px] text-[var(--fg-muted)] truncate">
                  {asset.attribution}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--sf-green)] hover:underline cursor-pointer min-h-[36px] shrink-0"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    Inspect
                    <span className="sr-only"> {asset.title}</span>
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {currentAsset && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentAsset.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveIndex(null);
          }}
        >
          <div
            className="w-full max-w-5xl rounded-[var(--radius-card)] bg-[var(--bg-surface)] text-[var(--fg-primary)] overflow-hidden border border-[var(--border-hairline)] max-h-[94vh] flex flex-col"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || filteredAssets.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const diff = endX - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(diff) > 45) {
                if (diff < 0) {
                  setActiveIndex((activeIndex + 1) % filteredAssets.length);
                } else {
                  setActiveIndex(
                    (activeIndex - 1 + filteredAssets.length) % filteredAssets.length
                  );
                }
              }
            }}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border-hairline)] shrink-0">
              <div>
                <p className="font-semibold text-sm" style={{ fontFamily: 'var(--font-display)' }}>
                  {currentAsset.title}
                </p>
                <p className="text-[11px] text-[var(--fg-muted)]">
                  {currentAsset.institution || currentAsset.attribution}
                  {currentAsset.width && currentAsset.height
                    ? ` · ${currentAsset.width}×${currentAsset.height}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[var(--bg-dark)] p-4 flex items-center justify-center flex-1 min-h-[240px] max-h-[55vh]">
              <img
                src={currentAsset.path}
                alt={currentAsset.altText}
                referrerPolicy="no-referrer"
                className="max-h-[50vh] w-auto object-contain rounded"
              />
            </div>

            <div className="p-4 sm:p-5 space-y-3 border-t border-[var(--border-hairline)] shrink-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[var(--fg-secondary)]">
                <div className="space-y-1">
                  <p className="font-semibold text-[var(--fg-primary)]">{currentAsset.caption}</p>
                  <p className="text-[var(--fg-muted)]">
                    Attribution: {currentAsset.attribution} · {currentAsset.usagePermission}
                    {currentAsset.retrievedDate ? ` · Retrieved ${currentAsset.retrievedDate}` : ''}
                  </p>
                  {currentAsset.sourceUrl && (
                    <a
                      href={currentAsset.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--sf-green)] hover:underline font-medium"
                    >
                      <span>Original Source URL</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
                {filteredAssets.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono text-[var(--fg-muted)] mr-1 tabular-nums">
                      {activeIndex + 1} / {filteredAssets.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (activeIndex - 1 + filteredAssets.length) % filteredAssets.length
                        )
                      }
                      aria-label="Previous image"
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-strong)] cursor-pointer hover:bg-[var(--bg-surface-muted)]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((activeIndex + 1) % filteredAssets.length)
                      }
                      aria-label="Next image"
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-strong)] cursor-pointer hover:bg-[var(--bg-surface-muted)]"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {filteredAssets.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {filteredAssets.map((thumb, tIdx) => (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => setActiveIndex(tIdx)}
                      aria-label={`Select ${thumb.title}`}
                      className={`shrink-0 rounded overflow-hidden border-2 transition-all cursor-pointer ${
                        tIdx === activeIndex
                          ? 'border-[var(--sf-green)] opacity-100'
                          : 'border-transparent opacity-60 hover:opacity-90'
                      }`}
                    >
                      <img
                        src={thumb.path}
                        alt=""
                        width={64}
                        height={42}
                        className="w-16 h-10 object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
