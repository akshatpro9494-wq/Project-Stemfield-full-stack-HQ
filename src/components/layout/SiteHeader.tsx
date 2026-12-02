import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, PauseCircle, PlayCircle, Search, X } from 'lucide-react';
import { HEADER_PRIMARY_CTA, MEGA_MENU_FEATURED, PRIMARY_NAV_LINKS } from '../../lib/navigation';
import { useAppData } from '../../context/AppDataContext';
import { useThreePreferences } from '../../context/ThreePreferencesContext';
import { Wordmark } from '../brand/Wordmark';

export function SiteHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMega, setActiveMega] = useState<'ecosystem' | 'solutions' | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  const location = useLocation();
  const navigate = useNavigate();
  const { snapshot } = useAppData();
  const { shouldRender3D, userDisabled3D, prefersReducedMotion, toggleUserDisabled3D } =
    useThreePreferences();

  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Track subtle scroll depth for border elevation
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route navigation
  useEffect(() => {
    setDrawerOpen(false);
    setActiveMega(null);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  // Close drawer when switching to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024 && drawerOpen) setDrawerOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [drawerOpen]);

  // Escape & outside-click closing for Mega Menu and Search popovers
  useEffect(() => {
    if (!activeMega && !searchOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMega(null);
        setSearchOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveMega(null);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [activeMega, searchOpen]);

  // Focus quick search input when opened
  useEffect(() => {
    if (searchOpen) {
      const t = window.setTimeout(() => searchInputRef.current?.focus(), 20);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [searchOpen]);

  // Mobile drawer scroll lock and keyboard trapping
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    setSearchOpen(false);
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? 'bg-[var(--bg-canvas)]/98 border-[var(--border-strong)] shadow-xs'
          : 'bg-[var(--bg-canvas)]/95 border-[var(--border-hairline)]'
      }`}
    >
      <div className="sf-container flex h-16 items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          aria-label="Stemfield Eduventures Home"
          className="shrink-0"
          onClick={() => setActiveMega(null)}
        >
          <Wordmark tone="dark" />
        </Link>

        {/* Zone 2: Single-line primary navigation + Accessible Mega Menu triggers */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-3.5 xl:gap-5">
          {PRIMARY_NAV_LINKS.map((item) => {
            if (item.hasMegaMenu) {
              const menuKey = item.hasMegaMenu;
              const isExpanded = activeMega === menuKey;
              return (
                <div key={item.href} className="relative flex items-center">
                  <NavLink
                    to={item.href}
                    className={({ isActive }) =>
                      `text-[14px] xl:text-[15px] font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                        isActive
                          ? 'text-[var(--sf-green)] border-[var(--sf-green)] font-semibold'
                          : 'text-[var(--fg-secondary)] border-transparent hover:text-[var(--fg-primary)] hover:border-[var(--border-strong)]'
                      }`
                    }
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {item.label}
                  </NavLink>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`mega-menu-${menuKey}`}
                    aria-label={`Toggle ${item.label} overview menu`}
                    onClick={() => {
                      setSearchOpen(false);
                      setActiveMega(isExpanded ? null : menuKey);
                    }}
                    className="ml-0.5 inline-flex items-center justify-center w-6 h-8 rounded text-[var(--fg-muted)] hover:text-[var(--sf-green)] cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        isExpanded ? 'rotate-180 text-[var(--sf-green)]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              );
            }

            return (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === '/'}
                className={({ isActive }) =>
                  `text-[14px] xl:text-[15px] font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                    isActive
                      ? 'text-[var(--sf-green)] border-[var(--sf-green)] font-semibold'
                      : 'text-[var(--fg-secondary)] border-transparent hover:text-[var(--fg-primary)] hover:border-[var(--border-strong)]'
                  }`
                }
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Zone 3: Quick Search + 3D Toggle + CTA + Mobile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={toggleUserDisabled3D}
              aria-pressed={!userDisabled3D}
              title={shouldRender3D ? 'Pause interactive 3D graphics' : 'Resume interactive 3D graphics'}
              aria-label={shouldRender3D ? 'Disable interactive 3D scenes' : 'Enable interactive 3D scenes'}
              className="hidden xl:inline-flex items-center gap-1.5 min-h-[38px] px-2.5 rounded-[var(--radius-control)] border border-[var(--border-hairline)] text-xs font-semibold text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
            >
              {shouldRender3D ? (
                <>
                  <PauseCircle className="w-3.5 h-3.5 text-[var(--sf-green)]" aria-hidden="true" />
                  <span>3D On</span>
                </>
              ) : (
                <>
                  <PlayCircle className="w-3.5 h-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
                  <span>3D Off</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setActiveMega(null);
              setSearchOpen((prev) => !prev);
            }}
            aria-expanded={searchOpen}
            aria-label="Toggle quick site search"
            className="hidden sm:inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-[var(--radius-control)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>

          <Link
            to={HEADER_PRIMARY_CTA.href}
            className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold hover:bg-[var(--sf-green-hover)] transition-colors whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {HEADER_PRIMARY_CTA.label}
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-primary)] cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Quick Search Drawer Bar */}
      {searchOpen && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-3 shadow-sm">
          <div className="sf-container flex flex-wrap items-center gap-3">
            <form onSubmit={handleQuickSearchSubmit} className="flex flex-1 items-center gap-2 min-w-[240px]" role="search">
              <label htmlFor="header-quick-search" className="sr-only">
                Quick search Stemfield site
              </label>
              <input
                ref={searchInputRef}
                id="header-quick-search"
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search campuses, Robotics Lab, Vijay Nagar, Baldeobagh, AI..."
                className="min-h-[42px] flex-1 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--fg-primary)]"
              />
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold hover:bg-[var(--sf-green-hover)] cursor-pointer"
              >
                Search
              </button>
            </form>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search bar"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[var(--radius-control)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Accessible Desktop Mega Menu Panel */}
      {activeMega && (
        <div
          id={`mega-menu-${activeMega}`}
          role="region"
          aria-label={MEGA_MENU_FEATURED[activeMega].heading}
          className="hidden lg:block border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-md"
        >
          <div className="sf-container py-6 grid grid-cols-12 gap-8 items-start">
            <div className="col-span-4 space-y-3">
              <p className="type-kicker text-[var(--sf-green)]">
                {MEGA_MENU_FEATURED[activeMega].heading}
              </p>
              <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                {MEGA_MENU_FEATURED[activeMega].subheading}
              </p>
              <div className="rounded-[12px] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-dark)]">
                <img
                  src={MEGA_MENU_FEATURED[activeMega].previewMediaPath}
                  alt={MEGA_MENU_FEATURED[activeMega].previewMediaAlt}
                  width={360}
                  height={200}
                  className="w-full h-36 object-cover"
                />
                <p className="px-3 py-2 text-xs text-[var(--fg-on-dark)] font-medium">
                  {MEGA_MENU_FEATURED[activeMega].previewLabel}
                </p>
              </div>
              <Link
                to={MEGA_MENU_FEATURED[activeMega].ctaHref}
                onClick={() => setActiveMega(null)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4"
              >
                <span>{MEGA_MENU_FEATURED[activeMega].ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="col-span-8 grid grid-cols-2 gap-3">
              {activeMega === 'ecosystem'
                ? snapshot.institutions.map((inst) => (
                    <Link
                      key={inst.id}
                      to={`/ecosystem/${inst.slug}`}
                      onClick={() => setActiveMega(null)}
                      className="rounded-[10px] border border-[var(--border-hairline)] p-3.5 hover:bg-[var(--bg-surface-sage)] hover:border-[var(--sf-green)] transition-colors"
                    >
                      <p className="text-xs font-semibold text-[var(--sf-green)]">{inst.category}</p>
                      <p className="text-sm font-semibold text-[var(--fg-primary)] mt-0.5">
                        {inst.name}
                      </p>
                      <p className="text-xs text-[var(--fg-muted)] mt-1 line-clamp-2">
                        {inst.locationLabel}
                      </p>
                    </Link>
                  ))
                : snapshot.solutions.slice(0, 6).map((sol) => (
                    <Link
                      key={sol.id}
                      to={`/solutions/${sol.slug}`}
                      onClick={() => setActiveMega(null)}
                      className="rounded-[10px] border border-[var(--border-hairline)] p-3.5 hover:bg-[var(--bg-surface-sage)] hover:border-[var(--sf-green)] transition-colors"
                    >
                      <p className="text-xs font-semibold text-[var(--sf-green)]">{sol.category}</p>
                      <p className="text-sm font-semibold text-[var(--fg-primary)] mt-0.5">
                        {sol.title}
                      </p>
                    </Link>
                  ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setDrawerOpen(false);
              menuButtonRef.current?.focus();
            }
          }}
        >
          <div
            id="mobile-navigation-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="ml-auto flex h-full w-full max-w-sm flex-col bg-[var(--bg-canvas)] border-l border-[var(--border-hairline)] p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border-hairline)]">
              <Wordmark tone="dark" compact />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  menuButtonRef.current?.focus();
                }}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-control)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile Menu Links" className="mt-6 flex flex-col gap-1">
              {PRIMARY_NAV_LINKS.map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  end={item.href === '/'}
                  className={({ isActive }) =>
                    `min-h-[44px] flex items-center px-3 rounded-[var(--radius-control)] text-base font-semibold transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-surface-sage)] text-[var(--sf-green)]'
                        : 'text-[var(--fg-primary)] hover:bg-[var(--bg-surface-muted)]'
                    }`
                  }
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/search"
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center gap-2 px-3 rounded-[var(--radius-control)] text-base font-semibold transition-colors ${
                    isActive
                      ? 'bg-[var(--bg-surface-sage)] text-[var(--sf-green)]'
                      : 'text-[var(--fg-primary)] hover:bg-[var(--bg-surface-muted)]'
                  }`
                }
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Search</span>
              </NavLink>
            </nav>

            {!prefersReducedMotion && (
              <div className="mt-4 pt-4 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={toggleUserDisabled3D}
                  className="w-full min-h-[44px] px-3 inline-flex items-center justify-between rounded-[var(--radius-control)] border border-[var(--border-hairline)] text-sm font-semibold text-[var(--fg-primary)] cursor-pointer"
                >
                  <span>Interactive 3D Graphics</span>
                  <span className="text-xs text-[var(--sf-green)]">
                    {shouldRender3D ? 'Enabled' : 'Static Mode'}
                  </span>
                </button>
              </div>
            )}

            <div className="mt-auto pt-6 border-t border-[var(--border-hairline)] space-y-3">
              <Link
                to={HEADER_PRIMARY_CTA.href}
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white font-semibold"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {HEADER_PRIMARY_CTA.label}
              </Link>
              <Link
                to="/admin/login"
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-strong)] text-sm font-semibold text-[var(--fg-secondary)]"
              >
                Staff Portal
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
