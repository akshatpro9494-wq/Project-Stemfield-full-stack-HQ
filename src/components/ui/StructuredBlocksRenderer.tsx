import React from 'react';
import { Link } from 'react-router-dom';
import { sanitizeHref } from '../../lib/security';
import type { MediaAsset, StructuredBlock } from '../../types/domain';
import { ResilientImage } from './Primitives';

export function StructuredBlocksRenderer({
  blocks,
  mediaList = [],
}: {
  blocks: StructuredBlock[];
  mediaList?: MediaAsset[];
}) {
  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          if (block.level === 2) {
            return (
              <h2 key={index} className="type-section text-[var(--fg-primary)] pt-4">
                {block.text}
              </h2>
            );
          }
          return (
            <h3 key={index} className="type-card text-[var(--fg-primary)] pt-2">
              {block.text}
            </h3>
          );
        }

        if (block.type === 'paragraph') {
          return (
            <p key={index} className="text-[var(--fg-secondary)] max-w-prose leading-relaxed">
              {block.text}
            </p>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={index} className="space-y-2.5 pl-5 list-disc text-[var(--fg-secondary)] max-w-prose">
              {block.items.map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'image') {
          const asset = mediaList.find((m) => m.id === block.mediaId);
          return (
            <ResilientImage
              key={index}
              src={asset?.path}
              alt={asset?.altText || block.caption || 'Illustrative visual'}
              caption={block.caption || asset?.caption}
              className="max-w-3xl my-6"
            />
          );
        }

        if (block.type === 'quotation') {
          return (
            <figure
              key={index}
              className="my-8 py-6 border-y border-[var(--border-hairline)] max-w-2xl"
            >
              <blockquote
                className="text-xl lg:text-2xl font-medium text-[var(--fg-primary)] leading-snug"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                “{block.quote}”
              </blockquote>
              <figcaption className="mt-3 text-sm text-[var(--fg-muted)]">
                — {block.attribution}
              </figcaption>
            </figure>
          );
        }

        if (block.type === 'statistic') {
          return (
            <div
              key={index}
              className="rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 max-w-md"
            >
              <p className="text-2xl font-semibold tabular-nums text-[var(--fg-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
                {block.value}
              </p>
              <p className="text-sm font-semibold text-[var(--fg-secondary)] mt-1">{block.label}</p>
              <p className="text-xs text-[var(--fg-muted)] mt-1">{block.sourceNote}</p>
            </div>
          );
        }

        if (block.type === 'cta') {
          const safeHref = sanitizeHref(block.href);
          const isExternal = safeHref.startsWith('http');
          return (
            <div
              key={index}
              className="rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-2xl"
            >
              <div>
                <p className="font-semibold text-[var(--fg-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
                  {block.label}
                </p>
                {block.description && (
                  <p className="text-sm text-[var(--fg-secondary)] mt-1">{block.description}</p>
                )}
              </div>
              {isExternal ? (
                <a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  {block.label}
                </a>
              ) : (
                <Link
                  to={safeHref}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  {block.label}
                </Link>
              )}
            </div>
          );
        }

        if (block.type === 'interactive_module') {
          return (
            <div
              key={index}
              className="rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface-sage)] p-5 max-w-2xl"
            >
              <p className="text-xs font-semibold text-[var(--sf-green)]">Interactive Educational Module</p>
              <p className="font-semibold text-[var(--fg-primary)] mt-1">{block.title}</p>
              <Link
                to={`/innovation/${block.moduleId}`}
                className="inline-block mt-2 text-sm font-semibold text-[var(--sf-green)] underline underline-offset-4"
              >
                Open Interactive Simulation
              </Link>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
