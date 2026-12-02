import React from 'react';
import { Link } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { snapshot } = useAppData();
  const isPreview = snapshot.settings.companyApprovalMode !== 'approved_production';

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--fg-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-[var(--sf-green)] focus:px-4 focus:py-2 focus:text-white focus:font-semibold"
      >
        Skip to main content
      </a>

      {isPreview && (
        <div
          role="region"
          aria-label="Preview environment disclosure"
          className="bg-[var(--sf-obsidian)] text-[var(--fg-on-dark-muted)] border-b border-[var(--border-on-dark)] text-xs py-1.5"
        >
          <div className="sf-container flex flex-wrap items-center justify-between gap-2">
            <p className="leading-snug">
              <span className="font-semibold text-[var(--sf-gold-on-dark)]">Concept Preview:</span>{' '}
              Verified campus media &amp; institutional data pending final corporate approval.{' '}
              {!snapshot.settings.liveFormsEnabled && 'Live form collection disabled. Public concept only; do not submit personal information.'}
            </p>
            <Link
              to="/privacy"
              className="text-[var(--fg-on-dark)] underline underline-offset-4 whitespace-nowrap"
            >
              Governance &amp; Notices
            </Link>
          </div>
        </div>
      )}

      <SiteHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>

      <SiteFooter isPreview={isPreview} />
    </div>
  );
}
