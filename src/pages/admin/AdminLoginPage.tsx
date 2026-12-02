import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { KeyRound, ShieldCheck, UserCog } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { apiRequest } from '../../lib/apiClient';
import { isFirebaseClientConfigured, signInWithGooglePopup } from '../../lib/firebaseClient';
import { Wordmark } from '../../components/brand/Wordmark';
import {
  Alert,
  Button,
  Card,
  Container,
  InputField,
} from '../../components/ui/Primitives';

export function AdminLoginPage() {
  const { snapshot, authState, refreshAuthSession } = useAppData();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showProvision, setShowProvision] = useState(false);
  const [provisionToken, setProvisionToken] = useState('');

  if (authState.loaded && authState.authenticated) {
    return <Navigate to="/admin" replace />;
  }

  const firebaseReady = isFirebaseClientConfigured();

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const idToken = await signInWithGooglePopup();
      const res = await apiRequest('/api/auth/session', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      });
      if (!res.ok) {
        setErrorMsg(res.error.message);
      } else {
        await refreshAuthSession();
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Google Sign-In could not be completed in this browser window.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrapAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!provisionToken.trim()) {
      setErrorMsg('Enter the server-configured FIRST_ADMIN_PROVISION_TOKEN.');
      return;
    }
    setLoading(true);
    try {
      const idToken = await signInWithGooglePopup();
      const res = await apiRequest('/api/auth/bootstrap-admin', {
        method: 'POST',
        body: JSON.stringify({ idToken, provisionToken }),
      });
      if (!res.ok) {
        setErrorMsg(res.error.message);
      } else {
        await refreshAuthSession();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Provisioning failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async (role: 'administrator' | 'editor') => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await apiRequest('/api/auth/demo-session', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      if (!res.ok) {
        setErrorMsg(res.error.message);
      } else {
        await refreshAuthSession();
      }
    } catch {
      setErrorMsg('Unable to start isolated demo staff session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex flex-col justify-center py-12">
      <Container className="max-w-lg space-y-6">
        <header className="flex items-center justify-between">
          <Link to="/" aria-label="Stemfield Eduventures Home">
            <Wordmark tone="dark" />
          </Link>
          <Link to="/" className="text-sm font-semibold text-[var(--sf-green)] hover:underline">
            Return to Public Site
          </Link>
        </header>

        <main id="main-content">
          <Card className="space-y-6">
            <div className="space-y-2 border-b border-[var(--border-hairline)] pb-4">
              <p className="type-kicker text-[var(--sf-green)]">Authorized Staff Only</p>
              <h1 className="type-section text-[var(--fg-primary)]">
                Administrative Sign-In
              </h1>
              <p className="text-sm text-[var(--fg-secondary)]">
                Staff authentication verifies a Firebase Google ID token on the server and
                issues a signed `HttpOnly` session cookie for explicitly registered accounts.
              </p>
            </div>

            {errorMsg && (
              <Alert variant="danger" title="Authentication Error">
                <p>{errorMsg}</p>
              </Alert>
            )}

            {snapshot.settings.publicDemoReadOnly && (
              <Alert variant="info" title="Public Concept — Staff Access Disabled">
                <p>Administrative sign-in and account provisioning are disabled on this public demonstration. No Google account is required to browse the site.</p>
              </Alert>
            )}
            <div className="space-y-3">
              <Button
                onClick={handleGoogleSignIn}
                disabled={loading || !firebaseReady || snapshot.settings.publicDemoReadOnly}
                className="w-full"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>
                  {firebaseReady
                    ? 'Sign in with Google (Firebase Auth)'
                    : 'Firebase Client Config Missing'}
                </span>
              </Button>

              {authState.firstAdminProvisioningRequired && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowProvision((v) => !v)}
                    className="text-xs font-semibold text-[var(--sf-green)] hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>First-Time Administrator Provisioning</span>
                  </button>

                  {showProvision && (
                    <form
                      onSubmit={handleBootstrapAdmin}
                      className="mt-3 p-4 rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] space-y-3"
                    >
                      <p className="text-xs text-[var(--fg-secondary)]">
                        No production administrator exists yet. Enter the one-time{' '}
                        <code>FIRST_ADMIN_PROVISION_TOKEN</code> from your server
                        environment and authenticate with Google to claim the initial
                        administrator role.
                      </p>
                      <InputField
                        id="provision-token"
                        type="password"
                        label="Server Provisioning Token"
                        value={provisionToken}
                        onChange={(e) => setProvisionToken(e.target.value)}
                      />
                      <Button type="submit" size="sm" disabled={loading}>
                        Verify Token &amp; Sign In with Google
                      </Button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {authState.demoLoginAvailable && (
              <div className="pt-5 border-t border-[var(--border-hairline)] space-y-3">
                <Alert variant="warning" title="Isolated Preview Demo Staff Access">
                  <p>
                    Available strictly in non-production preview environments to verify
                    CMS publishing, RBAC enforcement, and enquiry workflows without a
                    live Firebase staff whitelist.
                  </p>
                </Alert>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button
                    variant="secondary"
                    disabled={loading}
                    onClick={() => handleDemoSignIn('administrator')}
                  >
                    <UserCog className="w-4 h-4" aria-hidden="true" />
                    <span>Demo Administrator</span>
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={loading}
                    onClick={() => handleDemoSignIn('editor')}
                  >
                    <span>Demo Editor (RBAC)</span>
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </main>
      </Container>
    </div>
  );
}
