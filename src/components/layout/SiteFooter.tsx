import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { FOOTER_NAVIGATION } from '../../lib/navigation';
import { InstitutionLogo, Wordmark } from '../brand/Wordmark';

export function SiteFooter({ isPreview }: { isPreview: boolean }) {
  return (
    <footer className="dark-surface bg-[var(--bg-dark)] text-[var(--fg-on-dark)] border-t border-[var(--border-on-dark)]">
      <div className="sf-container py-14 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Corporate identity column */}
          <div className="lg:col-span-4 space-y-4">
            <Wordmark tone="light" />
            <p className="text-sm text-[var(--fg-on-dark-muted)] max-w-sm leading-relaxed">
              Fields of Possibility — Education beyond boundaries. Connecting foundational K–12
              schooling, laboratory-grade STEM education, athletics, and institutional strategy.
            </p>
            <div className="pt-2 space-y-1 text-xs text-[var(--fg-on-dark-muted)] leading-relaxed">
              <p className="font-semibold text-[var(--fg-on-dark)]">
                Stemfield Eduventures Private Limited
              </p>
              <p className="tabular-nums">
                CIN Lead: U85211MP2025PTC077921 · Jabalpur, Madhya Pradesh, India
              </p>
              <p>
                Legally distinct from associated school societies (CBSE 1030708 / Samiti) and
                Stemfield Skill Education Service LLC (Dubai).
              </p>
            </div>
            <div className="pt-2">
              <InstitutionLogo variant="labs" surface="dark" />
            </div>
          </div>

          {/* Organization Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-semibold text-[var(--fg-on-dark)]" style={{ fontFamily: 'var(--font-display)' }}>
              Organization
            </h2>
            <ul className="space-y-2 text-sm text-[var(--fg-on-dark-muted)]">
              {FOOTER_NAVIGATION.organization.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="hover:text-white underline-offset-4 hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Engagement Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-semibold text-[var(--fg-on-dark)]" style={{ fontFamily: 'var(--font-display)' }}>
              Engagement
            </h2>
            <ul className="space-y-2 text-sm text-[var(--fg-on-dark-muted)]">
              {FOOTER_NAVIGATION.engagement.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="hover:text-white underline-offset-4 hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Verified External Ecosystem */}
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-sm font-semibold text-[var(--fg-on-dark)]" style={{ fontFamily: 'var(--font-display)' }}>
              Verified Ecosystem Portals
            </h2>
            <ul className="space-y-2 text-sm text-[var(--fg-on-dark-muted)]">
              {FOOTER_NAVIGATION.verifiedExternalReferences.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white underline-offset-4 hover:underline"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="pt-3 flex flex-wrap gap-4 text-xs text-[var(--fg-on-dark-muted)]">
              {FOOTER_NAVIGATION.governance.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[var(--border-on-dark)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[var(--fg-on-dark-muted)]">
          <p>
            © {new Date().getFullYear()} Stemfield Eduventures Private Limited. All authorized
            institutional photographs used by school permission.
          </p>
          <p>
            {isPreview
              ? 'Research-backed digital headquarters preview — pending final corporate release authorization.'
              : 'Published corporate digital headquarters.'}
          </p>
        </div>
      </div>
    </footer>
  );
}
