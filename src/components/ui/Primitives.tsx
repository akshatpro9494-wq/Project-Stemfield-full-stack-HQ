import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ChevronRight, Info, AlertTriangle, X } from 'lucide-react';

export function Container({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`sf-container ${className}`}>{children}</div>;
}

export function Section({
  children,
  tone = 'ivory',
  id,
  className = '',
}: {
  children: React.ReactNode;
  tone?: 'ivory' | 'white' | 'sage' | 'dark';
  id?: string;
  className?: string;
}) {
  const toneClasses = {
    ivory: 'bg-[var(--bg-canvas)] text-[var(--fg-primary)]',
    white: 'bg-[var(--bg-surface)] text-[var(--fg-primary)] border-y border-[var(--border-hairline)]',
    sage: 'bg-[var(--bg-surface-sage)] text-[var(--fg-primary)] border-y border-[var(--border-hairline)]',
    dark: 'dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] border-y border-[var(--border-on-dark)]',
  }[tone];

  return (
    <section id={id} className={`sf-section ${toneClasses} ${className}`}>
      {children}
    </section>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'dark' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

const BUTTON_VARIANTS = {
  primary:
    'bg-[var(--sf-green)] text-[var(--fg-on-accent)] hover:bg-[var(--sf-green-hover)] active:bg-[var(--sf-green-active)] border border-transparent shadow-xs',
  secondary:
    'bg-[var(--bg-surface)] text-[var(--fg-primary)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-muted)]',
  ghost:
    'bg-transparent text-[var(--fg-primary)] border border-transparent hover:bg-[var(--bg-surface-muted)]',
  dark:
    'bg-[var(--sf-ivory)] text-[var(--sf-obsidian)] hover:bg-white border border-transparent shadow-xs',
  danger:
    'bg-[var(--status-danger-fg)] text-white hover:opacity-90 border border-transparent',
};

const BUTTON_SIZES = {
  sm: 'min-h-[40px] px-4 py-2 text-sm',
  md: 'min-h-[44px] px-5 py-2.5 text-[15px]',
  lg: 'min-h-[48px] px-7 py-3 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
      style={{ fontFamily: 'var(--font-display)' }}
      {...props}
    />
  );
}

export function LinkButton({
  to,
  variant = 'primary',
  size = 'md',
  className = '',
  children,
}: {
  to: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'dark' | 'outline-dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
}) {
  const extraVariant =
    variant === 'outline-dark'
      ? 'bg-transparent text-[var(--fg-on-dark)] border border-[var(--border-on-dark)] hover:bg-[var(--bg-dark-elevated)]'
      : BUTTON_VARIANTS[variant];

  return (
    <Link
      to={to}
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${extraVariant} ${BUTTON_SIZES[size]} ${className}`}
      style={{ fontFamily: 'var(--font-display)' }}
    >
      {children}
    </Link>
  );
}

export function Card({
  children,
  tone = 'light',
  className = '',
}: {
  children: React.ReactNode;
  tone?: 'light' | 'muted' | 'dark';
  className?: string;
}) {
  const toneStyle =
    tone === 'dark'
      ? 'bg-[var(--bg-dark-elevated)] border border-[var(--border-on-dark)] text-[var(--fg-on-dark)]'
      : tone === 'muted'
        ? 'bg-[var(--bg-surface-muted)] border border-[var(--border-hairline)] text-[var(--fg-primary)]'
        : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--fg-primary)]';

  return (
    <div className={`rounded-[var(--radius-card)] p-6 lg:p-8 ${toneStyle} ${className}`}>
      {children}
    </div>
  );
}

export function InputField({
  id,
  label,
  hint,
  error,
  required,
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-[var(--fg-primary)]"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {label}
        {required && <span className="text-[var(--status-danger-fg)] ml-1" aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`min-h-[44px] w-full rounded-[var(--radius-control)] border bg-[var(--bg-surface)] px-3.5 py-2.5 text-[15px] text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] transition-colors ${
          error
            ? 'border-[var(--status-danger-fg)]'
            : 'border-[var(--border-strong)] hover:border-[var(--fg-primary)]'
        } ${className}`}
        {...props}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-[var(--fg-muted)]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-semibold text-[var(--status-danger-fg)]">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextareaField({
  id,
  label,
  hint,
  error,
  required,
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-[var(--fg-primary)]"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {label}
        {required && <span className="text-[var(--status-danger-fg)] ml-1" aria-hidden="true">*</span>}
      </label>
      <textarea
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`min-h-[120px] w-full rounded-[var(--radius-control)] border bg-[var(--bg-surface)] px-3.5 py-2.5 text-[15px] text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] transition-colors ${
          error
            ? 'border-[var(--status-danger-fg)]'
            : 'border-[var(--border-strong)] hover:border-[var(--fg-primary)]'
        } ${className}`}
        {...props}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-[var(--fg-muted)]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-semibold text-[var(--status-danger-fg)]">
          {error}
        </p>
      )}
    </div>
  );
}

export function SelectField({
  id,
  label,
  options,
  hint,
  error,
  required,
  className = '',
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  hint?: string;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-[var(--fg-primary)]"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {label}
        {required && <span className="text-[var(--status-danger-fg)] ml-1" aria-hidden="true">*</span>}
      </label>
      <select
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`min-h-[44px] w-full rounded-[var(--radius-control)] border bg-[var(--bg-surface)] px-3.5 py-2.5 text-[15px] text-[var(--fg-primary)] transition-colors ${
          error
            ? 'border-[var(--status-danger-fg)]'
            : 'border-[var(--border-strong)] hover:border-[var(--fg-primary)]'
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-[var(--fg-muted)]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-semibold text-[var(--status-danger-fg)]">
          {error}
        </p>
      )}
    </div>
  );
}

export function CheckboxField({
  id,
  label,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: React.ReactNode;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="inline-flex items-start gap-3 cursor-pointer min-h-[44px] py-1">
        <input
          id={id}
          type="checkbox"
          aria-invalid={Boolean(error)}
          className="mt-1 h-5 w-5 rounded border-[var(--border-strong)] accent-[var(--sf-green)] shrink-0 cursor-pointer"
          {...props}
        />
        <span className="text-sm text-[var(--fg-secondary)] leading-snug">{label}</span>
      </label>
      {error && (
        <p role="alert" className="text-xs font-semibold text-[var(--status-danger-fg)]">
          {error}
        </p>
      )}
    </div>
  );
}

export function Alert({
  variant = 'info',
  title,
  children,
  className = '',
}: {
  variant?: 'info' | 'success' | 'warning' | 'danger';
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const styles = {
    info: {
      box: 'bg-[var(--status-info-bg)] text-[var(--status-info-fg)] border-[var(--status-info-border)]',
      Icon: Info,
    },
    success: {
      box: 'bg-[var(--status-success-bg)] text-[var(--status-success-fg)] border-[var(--status-success-border)]',
      Icon: CheckCircle2,
    },
    warning: {
      box: 'bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] border-[var(--status-warning-border)]',
      Icon: AlertTriangle,
    },
    danger: {
      box: 'bg-[var(--status-danger-bg)] text-[var(--status-danger-fg)] border-[var(--status-danger-border)]',
      Icon: AlertCircle,
    },
  }[variant];

  const Icon = styles.Icon;

  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      className={`rounded-[var(--radius-control)] border p-4 flex items-start gap-3 text-sm ${styles.box} ${className}`}
    >
      <Icon className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
      <div className="space-y-1">
        {title && (
          <p className="font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
            {title}
          </p>
        )}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

export function StatusIndicator({
  tone = 'neutral',
  label,
}: {
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  label: string;
}) {
  const colorMap = {
    neutral: 'text-[var(--fg-secondary)] border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]',
    success: 'text-[var(--status-success-fg)] border-[var(--status-success-border)] bg-[var(--status-success-bg)]',
    warning: 'text-[var(--status-warning-fg)] border-[var(--status-warning-border)] bg-[var(--status-warning-bg)]',
    danger: 'text-[var(--status-danger-fg)] border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]',
    info: 'text-[var(--status-info-fg)] border-[var(--status-info-border)] bg-[var(--status-info-bg)]',
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${colorMap}`}
    >
      {label}
    </span>
  );
}

export function Breadcrumbs({
  items,
  tone = 'light',
}: {
  items: { label: string; href?: string }[];
  tone?: 'light' | 'dark';
}) {
  const textBase = tone === 'dark' ? 'text-[var(--fg-on-dark-muted)]' : 'text-[var(--fg-muted)]';
  const textActive = tone === 'dark' ? 'text-[var(--fg-on-dark)]' : 'text-[var(--fg-primary)]';

  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-sm ${textBase}`}>
      {items.map((item, idx) => (
        <React.Fragment key={item.label}>
          {idx > 0 && <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />}
          {item.href ? (
            <Link to={item.href} className="hover:underline underline-offset-4">
              {item.label}
            </Link>
          ) : (
            <span className={`font-semibold ${textActive}`} aria-current="page">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4 pt-6 border-t border-[var(--border-hairline)]">
      <p className="text-sm text-[var(--fg-muted)] tabular-nums">
        Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 lg:p-12 text-center max-w-2xl mx-auto">
      <h3 className="type-card text-[var(--fg-primary)]">{title}</h3>
      <p className="mt-2 text-[15px] text-[var(--fg-secondary)] max-w-prose mx-auto">{description}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = 'h-6 w-full' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-[var(--radius-control)] bg-[var(--bg-surface-muted)] ${className}`}
    />
  );
}

export function AccessibleDialog({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      previousActiveRef.current = document.activeElement as HTMLElement | null;
      const timer = window.setTimeout(() => closeBtnRef.current?.focus(), 20);
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else if (previousActiveRef.current) {
      previousActiveRef.current.focus();
      previousActiveRef.current = null;
    }
    return undefined;
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sf-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-[var(--radius-card)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 shadow-lg text-[var(--fg-primary)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="sf-dialog-title" className="type-card">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm text-[var(--fg-secondary)]">{description}</p>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

export function Accordion({
  items,
}: {
  items: { id: string; question: string; answer: string }[];
}) {
  return (
    <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
      {items.map((item) => (
        <details key={item.id} className="group py-4">
          <summary className="flex cursor-pointer items-center justify-between gap-4 list-none font-semibold text-[var(--fg-primary)] min-h-[44px]" style={{ fontFamily: 'var(--font-display)' }}>
            <span>{item.question}</span>
            <span className="text-sm text-[var(--fg-muted)] group-open:hidden">+</span>
            <span className="text-sm text-[var(--fg-muted)] hidden group-open:inline">−</span>
          </summary>
          <p className="mt-2 text-[15px] text-[var(--fg-secondary)] max-w-3xl leading-relaxed">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}

export function ResilientImage({
  src,
  webpSrc,
  alt,
  caption,
  width,
  height,
  aspectClass = 'aspect-[4/3]',
  priority = false,
  zoomOnHover = false,
  className = '',
}: {
  src?: string;
  webpSrc?: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  aspectClass?: string;
  priority?: boolean;
  zoomOnHover?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  return (
    <figure className={`m-0 ${className}`}>
      <div
        className={`relative overflow-hidden rounded-[var(--radius-card)] bg-[var(--bg-dark)] border border-[var(--border-hairline)] ${aspectClass} ${
          zoomOnHover ? 'sf-photo-frame' : ''
        }`}
      >
        {src && !failed ? (
          <picture>
            {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
            <img
              src={src}
              alt={alt}
              width={width}
              height={height}
              loading={priority ? 'eager' : 'lazy'}
              decoding={priority ? 'sync' : 'async'}
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className="w-full h-full object-cover"
            />
          </picture>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[var(--fg-on-dark-muted)] bg-[var(--bg-dark)]">
            <p className="text-sm font-medium">{alt}</p>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs text-[var(--fg-muted)] leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
