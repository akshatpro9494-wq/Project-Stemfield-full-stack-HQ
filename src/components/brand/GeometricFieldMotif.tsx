import React from 'react';

interface GeometricFieldMotifProps {
  variant?: 'hero' | 'section' | 'card';
  tone?: 'dark' | 'light';
  className?: string;
}

export function GeometricFieldMotif({
  variant = 'hero',
  tone = 'dark',
  className = '',
}: GeometricFieldMotifProps) {
  const gridStroke =
    tone === 'dark' ? 'rgba(221, 232, 223, 0.14)' : 'rgba(23, 37, 33, 0.1)';
  const arcPrimary =
    tone === 'dark' ? 'rgba(221, 232, 223, 0.42)' : 'rgba(23, 98, 70, 0.28)';
  const arcGold = tone === 'dark' ? '#D5B97B' : '#B89A5A';
  const nodeFill = tone === 'dark' ? '#F7F6F0' : '#176246';

  if (variant === 'card') {
    return (
      <svg
        viewBox="0 0 320 160"
        fill="none"
        aria-hidden="true"
        className={`w-full h-full ${className}`}
      >
        <line x1="0" y1="80" x2="320" y2="80" stroke={gridStroke} strokeWidth="1" />
        <line x1="160" y1="0" x2="160" y2="160" stroke={gridStroke} strokeWidth="1" />
        <circle cx="160" cy="80" r="56" stroke={arcPrimary} strokeWidth="1.1" />
        <ellipse
          cx="160"
          cy="80"
          rx="96"
          ry="34"
          transform="rotate(-18 160 80)"
          stroke={arcGold}
          strokeWidth="1.25"
        />
        <circle cx="216" cy="80" r="3" fill={arcGold} />
        <circle cx="160" cy="24" r="2.5" fill={nodeFill} />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 640 520"
      fill="none"
      aria-hidden="true"
      className={`w-full h-auto ${className}`}
    >
      {/* Engineering coordinate grid */}
      <g stroke={gridStroke} strokeWidth="1">
        <line x1="40" y1="260" x2="600" y2="260" />
        <line x1="320" y1="24" x2="320" y2="496" />
        <line x1="120" y1="60" x2="520" y2="460" strokeDasharray="3 5" />
        <line x1="520" y1="60" x2="120" y2="460" strokeDasharray="3 5" />
        <rect x="100" y="60" width="440" height="400" rx="2" />
      </g>

      {/* Concentric fields of possibility */}
      <circle cx="320" cy="260" r="210" stroke={gridStroke} strokeWidth="1" />
      <circle cx="320" cy="260" r="152" stroke={arcPrimary} strokeWidth="1.25" />
      <circle cx="320" cy="260" r="92" stroke={arcPrimary} strokeWidth="1.25" strokeDasharray="6 6" />

      {/* Orbital elliptic trajectories */}
      <ellipse
        cx="320"
        cy="260"
        rx="238"
        ry="88"
        transform="rotate(-24 320 260)"
        stroke={arcGold}
        strokeWidth="1.4"
      />
      <ellipse
        cx="320"
        cy="260"
        rx="196"
        ry="68"
        transform="rotate(32 320 260)"
        stroke={arcPrimary}
        strokeWidth="1.15"
      />

      {/* Geometric locus points */}
      <circle cx="320" cy="260" r="6" fill={arcGold} />
      <circle cx="472" cy="260" r="4" fill={nodeFill} />
      <circle cx="228" cy="260" r="4" fill={arcGold} />
      <circle cx="320" cy="108" r="3.5" fill={nodeFill} />
      <circle cx="495" cy="182" r="4" fill={arcGold} />

      {/* Precision calibration ticks */}
      <g stroke={arcGold} strokeWidth="1.2">
        <line x1="312" y1="50" x2="328" y2="50" />
        <line x1="312" y1="470" x2="328" y2="470" />
        <line x1="110" y1="252" x2="110" y2="268" />
        <line x1="530" y1="252" x2="530" y2="268" />
      </g>
    </svg>
  );
}
