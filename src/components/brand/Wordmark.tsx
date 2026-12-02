import React from 'react';

interface WordmarkProps {
  tone?: 'light' | 'dark';
  compact?: boolean;
}

export function Wordmark({ tone = 'dark', compact = false }: WordmarkProps) {
  const textColor = tone === 'light' ? 'text-[#FAF9F5]' : 'text-[#142620]';
  const subtitleColor = tone === 'light' ? 'text-[#DEC389]' : 'text-[#0D7452]';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${textColor}`}>
      <img
        src="/brand/stemfield-mark.png"
        alt=""
        width={compact ? 26 : 30}
        height={compact ? 25 : 29}
        aria-hidden="true"
        className="shrink-0 object-contain"
      />
      <span className="flex flex-col leading-none">
        <span
          className="font-bold tracking-[-0.024em]"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: compact ? '0.96rem' : '1.08rem',
          }}
        >
          Stemfield Eduventures
        </span>
        {!compact && (
          <span
            className={`text-[10px] font-semibold tracking-[0.09em] uppercase mt-0.5 ${subtitleColor}`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Fields of Possibility
          </span>
        )}
      </span>
    </span>
  );
}

export function InstitutionLogo({
  variant,
  surface = 'light',
  className = '',
}: {
  variant: 'school' | 'group' | 'sports' | 'labs' | 'crest';
  surface?: 'light' | 'dark';
  className?: string;
}) {
  if (variant === 'labs') {
    // Official labs logo uses pure white lettering — strictly rendered inside a dark Obsidian panel
    return (
      <span
        className={`inline-flex items-center justify-center rounded-[8px] px-3 py-1.5 ${
          surface === 'light' ? 'bg-[var(--sf-obsidian)]' : ''
        } ${className}`}
      >
        <img
          src="/brand/stemfield-labs-logo.png"
          alt="Stemfield Labs official logo"
          width={168}
          height={47}
          className="h-8 w-auto object-contain"
        />
      </span>
    );
  }

  const assetMap = {
    school: {
      src: '/brand/stemfield-school-logo.png',
      alt: 'Stemfield International School official logo',
      w: 210,
      h: 50,
    },
    group: {
      src: '/brand/stemfield-group.png',
      alt: 'Stemfield Group of Education official mark',
      w: 180,
      h: 61,
    },
    sports: {
      src: '/brand/stemfield-sports-logo.png',
      alt: 'Stemfield Sports Academy official logo',
      w: 132,
      h: 56,
    },
    crest: {
      src: '/brand/stemfield-logos-crest.png',
      alt: 'Stemfield institutional crest',
      w: 84,
      h: 62,
    },
  }[variant];

  return (
    <span
      className={`inline-flex items-center justify-center rounded-[8px] px-3 py-1.5 ${
        surface === 'dark' ? 'bg-[#FAF9F5]' : ''
      } ${className}`}
    >
      <img
        src={assetMap.src}
        alt={assetMap.alt}
        width={assetMap.w}
        height={assetMap.h}
        className="h-9 w-auto object-contain"
      />
    </span>
  );
}
