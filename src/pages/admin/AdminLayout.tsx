import React from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import { ArrowLeft, LogOut, ShieldCheck } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { ADMIN_NAV_ITEMS } from '../../lib/navigation';
import { apiRequest } from '../../lib/apiClient';
import { signOutFirebaseClient } from '../../lib/firebaseClient';
import { Wordmark } from '../../components/brand/Wordmark';
import { Alert, Button, Card, Container, Skeleton, StatusIndicator } from '../../components/ui/Primitives';

export function AdminLayout({ requireAdmin = false }: { requireAdmin?: boolean }) {
  const { authState, refreshAuthSession } = useAppData();

  if (!authState.loaded) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] p-8">
        <Container className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-64 w-full" />
        </Container>
      </div>
    );
  }

  if (!authState.authenticated || !authState.staff) {
    return <Navigate to="/admin/login" replace />;
  }

  const staff = authState.staff;
  const isAdmin = staff.role === 'administrator';

  const handleSignOut = async () => {
    await apiRequest('/api/auth/session', { method: 'DELETE' });
    await signOutFirebaseClient();
    await refreshAuthSession();
  };

  const visibleNav = ADMIN_NAV_ITEMS.filter((item) =>
    item.adminOnly ? isAdmin : true
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--fg-primary)]">
      <header className="dark-surface bg-[var(--bg-dark)] text-[var(--fg-on-dark)] border-b border-[var(--border-on-dark)]">
        <div className="sf-container h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="inline-flex items-center gap-3">
              <Wordmark tone="light" compact />
            </Link>
            <span className="hidden sm:inline-block text-xs text-[var(--sf-gold-on-dark)] font-semibold">
              Governance Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs text-[var(--fg-on-dark-muted)]">
              <ShieldCheck className="w-4 h-4 text-[var(--sf-gold-on-dark)]" aria-hidden="true" />
              <span>{staff.email}</span>
              <span className="uppercase font-semibold text-white">({staff.role})</span>
            </div>
            <Link
              to="/"
              className="min-h-[36px] px-3 inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-on-dark)] text-xs font-semibold text-[var(--fg-on-dark)] hover:bg-[var(--bg-dark-elevated)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Public Site</span>
            </Link>
            <Button
              size="sm"
              variant="secondary"
              onClick={handleSignOut}
              className="text-xs"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="sf-container flex-1 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3 space-y-4">
          <Card className="p-4 space-y-3">
            <div className="pb-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[var(--fg-primary)]">
                  {staff.displayName}
                </p>
                <p className="text-xs text-[var(--fg-muted)] capitalize">Role: {staff.role}</p>
              </div>
              {authState.isDemoSession && (
                <StatusIndicator tone="warning" label="Demo Session" />
              )}
            </div>

            <nav aria-label="Admin Portal Navigation" className="flex flex-col gap-1">
              {visibleNav.map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  end={item.href === '/admin'}
                  className={({ isActive }) =>
                    `min-h-[40px] px-3 py-2 rounded-[var(--radius-control)] text-sm font-medium flex items-center transition-colors ${
                      isActive
                        ? 'bg-[var(--sf-green)] text-white'
                        : 'text-[var(--fg-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--fg-primary)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </Card>
        </aside>

        <main id="admin-main" className="lg:col-span-9 space-y-6">
          {requireAdmin && !isAdmin ? (
            <Alert variant="danger" title="403 · Insufficient Staff Privileges">
              <p>
                Your account holds the <strong>editor</strong> role. Access to enquiries,
                career applicants, staff management, audit logs, and corporate settings
                requires the <strong>administrator</strong> role.
              </p>
            </Alert>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
