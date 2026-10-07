import React from "react";

interface MotifProps {
  className?: string;
  size?: number;
  color?: string;
}

/**
 * Mandala Lotus / Gateway Star Motif
 * Inspired by Indian sacred geometry and architectural gateway arches.
 * Drawn with interlocking radial arcs and petaled concentric geometry.
 */
export const MandalaMotif: React.FC<MotifProps> = ({
  className = "w-10 h-10 text-saffron-500",
  size = 40,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Concentric outer circle */}
    <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
    <circle cx="50" cy="50" r="38" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.4" />
    
    {/* 8 Interlocking Gateway Petals */}
    <path
      d="M50 4 C58 25, 75 42, 96 50 C75 58, 58 75, 50 96 C42 75, 25 58, 4 50 C25 42, 42 25, 50 4 Z"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="currentColor"
      fillOpacity="0.06"
    />
    <path
      d="M50 14 C56 30, 70 44, 86 50 C70 56, 56 70, 50 86 C44 70, 30 56, 14 50 C30 44, 44 30, 50 14 Z"
      stroke="currentColor"
      strokeWidth="1.2"
      fill="currentColor"
      fillOpacity="0.1"
    />
    
    {/* 45-degree diagonal sub-petals */}
    <g transform="rotate(45 50 50)">
      <path
        d="M50 18 C55 32, 68 45, 82 50 C68 55, 55 68, 50 82 C45 68, 32 55, 18 50 C32 45, 45 32, 50 18 Z"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.6"
      />
    </g>

    {/* Central Bindu / Core Lotus */}
    <circle cx="50" cy="50" r="10" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.2" />
    <circle cx="50" cy="50" r="3.5" fill="currentColor" />
  </svg>
);

/**
 * Torana Gateway Arch Motif
 * Reflects eastern Indian temple torana gateways and perforated jali screens.
 */
export const ToranaArchMotif: React.FC<MotifProps> = ({
  className = "w-8 h-8 text-saffron-500",
  size = 32,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Stepped Base */}
    <rect x="8" y="56" width="48" height="3" rx="1.5" fill="currentColor" opacity="0.6" />
    {/* Gateway Pillars */}
    <rect x="12" y="24" width="4" height="32" rx="1" fill="currentColor" opacity="0.7" />
    <rect x="48" y="24" width="4" height="32" rx="1" fill="currentColor" opacity="0.7" />
    {/* Torana Double Arch Curve */}
    <path
      d="M14 24 Q32 10 50 24 Q32 20 14 24 Z"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="currentColor"
      fillOpacity="0.12"
    />
    <path
      d="M12 20 Q32 4 52 20"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Pinnacle Kalasha Finial */}
    <circle cx="32" cy="7" r="2.5" fill="currentColor" />
    <path d="M32 3 L32 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/**
 * Jali Lattice Pattern Tile (Background pattern)
 */
export const JaliPattern: React.FC<{ className?: string; opacity?: number }> = ({
  className = "absolute inset-0 pointer-events-none",
  opacity = 0.035,
}) => (
  <svg
    className={className}
    width="100%"
    height="100%"
    xmlns="http://www.w3.org/2000/svg"
    style={{ opacity }}
    aria-hidden="true"
  >
    <defs>
      <pattern id="jali-grid" width="48" height="48" patternUnits="userSpaceOnUse">
        <circle cx="24" cy="24" r="18" fill="none" stroke="#1F1F1F" strokeWidth="0.8" />
        <circle cx="0" cy="0" r="18" fill="none" stroke="#1F1F1F" strokeWidth="0.8" />
        <circle cx="48" cy="0" r="18" fill="none" stroke="#1F1F1F" strokeWidth="0.8" />
        <circle cx="0" cy="48" r="18" fill="none" stroke="#1F1F1F" strokeWidth="0.8" />
        <circle cx="48" cy="48" r="18" fill="none" stroke="#1F1F1F" strokeWidth="0.8" />
        <circle cx="24" cy="24" r="3" fill="#E96C2F" opacity="0.6" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#jali-grid)" />
  </svg>
);
