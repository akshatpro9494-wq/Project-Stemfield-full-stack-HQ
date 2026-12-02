import React, { useState } from 'react';
import { InstitutionLogo, Wordmark } from '../../components/brand/Wordmark';
import { HeroOrbitalSculpture } from '../../features/three/HeroSculptureCanvas';
import {
  AccessibleDialog,
  Alert,
  Breadcrumbs,
  Button,
  Card,
  Container,
  InputField,
  Section,
  SelectField,
  StatusIndicator,
  TextareaField,
} from '../../components/ui/Primitives';

const TOKENS = [
  { name: 'Obsidian Forest Canvas', hex: '#091F1A', token: '--sf-obsidian' },
  { name: 'Signature Emerald', hex: '#0D7452', token: '--sf-green' },
  { name: 'Fresh Jade Highlight', hex: '#37B88A', token: '--sf-jade' },
  { name: 'Warm Porcelain Surface', hex: '#FAF9F5', token: '--sf-ivory' },
  { name: 'Mist Sage Soft Ground', hex: '#E3EDE7', token: '--sf-mist' },
  { name: 'Champagne Brass Gold', hex: '#C5A66B', token: '--sf-gold' },
];

export function DesignSystemPage() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <section className="dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 border-b border-[var(--border-on-dark)]">
        <Container className="space-y-4">
          <Breadcrumbs
            tone="dark"
            items={[{ label: 'Home', href: '/' }, { label: 'Design System (Internal)' }]}
          />
          <p className="type-kicker text-[var(--sf-gold-on-dark)]">
            Living Emerald v2.1 Design Reference · Noindex
          </p>
          <h1 className="type-page text-[var(--fg-on-dark)]">
            Stemfield Corporate Design System
          </h1>
          <p className="text-[var(--fg-on-dark-muted)] max-w-2xl">
            Tokenized specification covering Living Emerald colors, Manrope + Source Sans 3
            editorial typography, light/dark logo polarity rules, Three.js orbital motif, and
            accessible primitives.
          </p>
        </Container>
      </section>

      <Section tone="ivory">
        <Container className="space-y-12">
          <div className="space-y-4">
            <h2 className="type-section">1. Living Emerald Color Tokens</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {TOKENS.map((t) => (
                <Card key={t.token} className="flex items-center gap-4 p-4">
                  <div
                    className="w-12 h-12 rounded-[8px] border border-[var(--border-hairline)] shrink-0"
                    style={{ backgroundColor: t.hex }}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-sm text-[var(--fg-primary)]">{t.name}</p>
                    <p className="text-xs font-mono text-[var(--fg-muted)]">
                      {t.hex} · var({t.token})
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="type-section">2. Brand Wordmark, Official Logos &amp; Orbital 3D Sculpture</h2>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="space-y-4">
                  <p className="text-xs font-semibold text-[var(--fg-muted)]">Light Surface Lockups</p>
                  <Wordmark tone="dark" />
                  <div className="pt-2 flex flex-wrap gap-3">
                    <InstitutionLogo variant="school" surface="light" />
                    <InstitutionLogo variant="group" surface="light" />
                    <InstitutionLogo variant="sports" surface="light" />
                  </div>
                </Card>
                <Card tone="dark" className="space-y-4">
                  <p className="text-xs font-semibold text-[#C6D6CE]">Dark Surface Lockups</p>
                  <Wordmark tone="light" />
                  <div className="pt-2 flex flex-wrap gap-3">
                    <InstitutionLogo variant="labs" surface="dark" />
                    <InstitutionLogo variant="school" surface="dark" />
                  </div>
                </Card>
              </div>
              <Card tone="dark" className="lg:col-span-5 p-4">
                <HeroOrbitalSculpture />
              </Card>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="type-section">3. Typography Scale</h2>
            <Card className="space-y-4">
              <p className="type-kicker text-[var(--sf-green)]">Kicker · Eyebrow Label</p>
              <p className="type-hero">Hero Headline Scale</p>
              <p className="type-page">Page Title Scale</p>
              <p className="type-section">Section Heading Scale</p>
              <p className="type-card">Card Heading Scale</p>
              <p className="max-w-prose text-[var(--fg-secondary)]">
                Body text renders in Source Sans 3 at an accessible line length (60–75
                characters) with calm editorial rhythm and high foreground contrast.
              </p>
            </Card>
          </div>

          <div className="space-y-4">
            <h2 className="type-section">4. Buttons, Status Indicators &amp; Alerts</h2>
            <Card className="space-y-6">
              <div className="flex flex-wrap gap-3">
                <Button variant="primary">Primary Action</Button>
                <Button variant="secondary">Secondary Action</Button>
                <Button variant="ghost">Ghost Action</Button>
                <Button variant="danger">Destructive Action</Button>
                <Button variant="primary" onClick={() => setDialogOpen(true)}>
                  Open Accessible Dialog
                </Button>
              </div>
              <div className="flex flex-wrap gap-3">
                <StatusIndicator tone="neutral" label="DRAFT" />
                <StatusIndicator tone="info" label="IN_REVIEW" />
                <StatusIndicator tone="success" label="PUBLISHED" />
                <StatusIndicator tone="warning" label="PREVIEW FIXTURE" />
                <StatusIndicator tone="danger" label="ARCHIVED" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Alert variant="info" title="Informational Alert">
                  Clear system state without deceptive telemetry.
                </Alert>
                <Alert variant="success" title="Success Confirmation">
                  Action verified and persisted.
                </Alert>
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <h2 className="type-section">5. Form Inputs</h2>
            <Card className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField id="ds-in" label="Organization Name" placeholder="Example Academy" />
              <SelectField
                id="ds-sel"
                label="Category"
                options={[
                  { value: 'stem', label: 'STEM Laboratories' },
                  { value: 'partner', label: 'Institutional Partnership' },
                ]}
              />
              <div className="md:col-span-2">
                <TextareaField id="ds-ta" label="Structured Summary" placeholder="Notes..." />
              </div>
            </Card>
          </div>
        </Container>
      </Section>

      <AccessibleDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Accessible Confirmation Dialog"
        description="Supports Escape dismissal, backdrop click close, and focus restoration."
      >
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>
            Close Dialog
          </Button>
        </div>
      </AccessibleDialog>
    </>
  );
}
