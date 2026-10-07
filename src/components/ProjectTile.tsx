import React from "react";

export type GradientVariant = "periwinkle" | "saffron" | "leaf" | "indigo" | "clay";
export type MotifVariant = "lotus" | "arch" | "rosette" | "jali" | "stepwell" | "kolam";

interface ProjectTileProps {
  gradient?: GradientVariant;
  motif?: MotifVariant;
  className?: string;
  drawOnLoad?: boolean;
}

const GRADIENT_STYLES: Record<GradientVariant, { background: string }> = {
  periwinkle: { background: "linear-gradient(135deg, #8FA2F0 0%, #B8C7FA 50%, #DCE4FF 100%)" },
  saffron: { background: "linear-gradient(135deg, #F08A4B 0%, #FFA873 50%, #FFE1CC 100%)" },
  leaf: { background: "linear-gradient(135deg, #9BCB6B 0%, #C0E39D 50%, #E6F4DA 100%)" },
  indigo: { background: "linear-gradient(135deg, #6E78D8 0%, #9EA5EB 50%, #E4DDFB 100%)" },
  clay: { background: "linear-gradient(135deg, #C9785A 0%, #DC9A81 50%, #F3E3D3 100%)" },
};

export const MotifSVG: React.FC<{ motif: MotifVariant; drawOnLoad?: boolean; className?: string }> = ({
  motif,
  drawOnLoad = false,
  className = "",
}) => {
  const strokeClass = drawOnLoad ? "motion-safe:animate-draw-motif" : "";

  switch (motif) {
    case "lotus":
      // Original 8-fold lotus geometry
      return (
        <svg
          viewBox="0 0 100 100"
          className={`w-full h-full ${className}`}
          fill="none"
          stroke="white"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Central bud */}
          <path
            d="M50 18 C44 32 44 48 50 68 C56 48 56 32 50 18 Z"
            className={strokeClass}
          />
          {/* Inner left petal */}
          <path
            d="M50 32 C38 40 32 54 44 68 C46 54 48 42 50 32 Z"
            className={strokeClass}
          />
          {/* Inner right petal */}
          <path
            d="M50 32 C62 40 68 54 56 68 C54 54 52 42 50 32 Z"
            className={strokeClass}
          />
          {/* Outer left petal */}
          <path
            d="M44 48 C28 54 22 66 36 74 C40 64 42 56 44 48 Z"
            className={strokeClass}
          />
          {/* Outer right petal */}
          <path
            d="M56 48 C72 54 78 66 64 74 C60 64 58 56 56 48 Z"
            className={strokeClass}
          />
          {/* Base horizontal water crescent */}
          <path d="M28 78 Q50 84 72 78" className={strokeClass} />
          <path d="M34 82 Q50 87 66 82" className={strokeClass} />
        </svg>
      );

    case "arch":
      // Cusped multi-foil arch outline
      return (
        <svg
          viewBox="0 0 100 100"
          className={`w-full h-full ${className}`}
          fill="none"
          stroke="white"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Outer arch frame */}
          <path
            d="M24 82 L24 52 C24 52 24 38 34 32 C38 29 44 28 47 22 C48.5 19 50 16 50 16 C50 16 51.5 19 53 22 C56 28 62 29 66 32 C76 38 76 52 76 52 L76 82"
            className={strokeClass}
          />
          {/* Inner cusps */}
          <path
            d="M32 82 L32 54 C32 46 36 44 42 42 C46 40 48 36 50 30 C52 36 54 40 58 42 C64 44 68 46 68 54 L68 82"
            className={strokeClass}
          />
          <line x1="20" y1="82" x2="80" y2="82" className={strokeClass} />
          <circle cx="50" cy="46" r="3.5" className={strokeClass} />
        </svg>
      );

    case "rosette":
      // Rosette of 6 intersecting circles
      return (
        <svg
          viewBox="0 0 100 100"
          className={`w-full h-full ${className}`}
          fill="none"
          stroke="white"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Center ring */}
          <circle cx="50" cy="50" r="26" className={strokeClass} />
          {/* Petal arcs formed by offset radii */}
          <path d="M50 24 A26 26 0 0 1 72.5 63 A26 26 0 0 1 27.5 63 Z" className={strokeClass} />
          <path d="M50 76 A26 26 0 0 1 27.5 37 A26 26 0 0 1 72.5 37 Z" className={strokeClass} />
          <circle cx="50" cy="50" r="6" className={strokeClass} />
          <circle cx="50" cy="50" r="38" strokeDasharray="3 3" className={strokeClass} />
        </svg>
      );

    case "stepwell":
      // Stepped geometric triangles (Baori / stepwell isometric profile)
      return (
        <svg
          viewBox="0 0 100 100"
          className={`w-full h-full ${className}`}
          fill="none"
          stroke="white"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Outer descending tiers */}
          <path
            d="M16 26 L30 26 L30 38 L42 38 L42 50 L50 50 L58 50 L58 38 L70 38 L70 26 L84 26"
            className={strokeClass}
          />
          <path
            d="M24 38 L36 38 L36 50 L46 50 L46 62 L50 62 L54 62 L54 50 L64 50 L64 38 L76 38"
            className={strokeClass}
          />
          <path
            d="M32 50 L42 50 L42 62 L48 62 L48 74 L50 74 L52 74 L52 62 L58 62 L58 50 L68 50"
            className={strokeClass}
          />
          {/* Central pool */}
          <rect x="44" y="74" width="12" height="10" className={strokeClass} />
        </svg>
      );

    case "jali":
      // Jali lattice fragment with interlocking diamond quatrefoils
      return (
        <svg
          viewBox="0 0 100 100"
          className={`w-full h-full ${className}`}
          fill="none"
          stroke="white"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M50 16 L84 50 L50 84 L16 50 Z" className={strokeClass} />
          <path d="M50 30 L70 50 L50 70 L30 50 Z" className={strokeClass} />
          <circle cx="50" cy="50" r="8" className={strokeClass} />
          <line x1="50" y1="16" x2="50" y2="84" className={strokeClass} />
          <line x1="16" y1="50" x2="84" y2="50" className={strokeClass} />
          <circle cx="50" cy="16" r="3" className={strokeClass} />
          <circle cx="84" cy="50" r="3" className={strokeClass} />
          <circle cx="50" cy="84" r="3" className={strokeClass} />
          <circle cx="16" cy="50" r="3" className={strokeClass} />
        </svg>
      );

    case "kolam":
      // Kolam loop (intertwined continuous loops around a grid)
      return (
        <svg
          viewBox="0 0 100 100"
          className={`w-full h-full ${className}`}
          fill="none"
          stroke="white"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* 5 matrix dots */}
          <circle cx="50" cy="50" r="2.2" fill="white" stroke="none" />
          <circle cx="34" cy="50" r="2.2" fill="white" stroke="none" />
          <circle cx="66" cy="50" r="2.2" fill="white" stroke="none" />
          <circle cx="50" cy="34" r="2.2" fill="white" stroke="none" />
          <circle cx="50" cy="66" r="2.2" fill="white" stroke="none" />
          {/* Continuous looping path weaving through the grid */}
          <path
            d="M50 20 C62 20 74 32 74 44 C74 54 62 50 62 50 C62 50 74 46 74 56 C74 68 62 80 50 80 C38 80 26 68 26 56 C26 46 38 50 38 50 C38 50 26 54 26 44 C26 32 38 20 50 20 Z"
            className={strokeClass}
          />
          <path
            d="M34 34 C44 24 56 24 66 34 C76 44 76 56 66 66 C56 76 44 76 34 66 C24 56 24 44 34 34 Z"
            strokeDasharray="2 3"
            className={strokeClass}
          />
        </svg>
      );
  }
};

export const ProjectTile: React.FC<ProjectTileProps> = ({
  gradient = "saffron",
  motif = "lotus",
  className = "",
  drawOnLoad = false,
}) => {
  const gradientStyle = GRADIENT_STYLES[gradient] || GRADIENT_STYLES.saffron;

  return (
    <div
      className={`group/tile relative rounded-[20px] overflow-hidden flex items-center justify-center select-none shadow-xs transition-all duration-600 bg-[position:0%_0%] hover:bg-[position:100%_100%] ${className}`}
      style={{
        ...gradientStyle,
        backgroundSize: "140% 140%",
      }}
    >
      {/* SVG Grain / Noise Overlay (8% opacity, hardware accelerated) */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.08] mix-blend-overlay"
        aria-hidden="true"
      >
        <filter id={`grain-${gradient}-${motif}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect
          width="100%"
          height="100%"
          filter={`url(#grain-${gradient}-${motif})`}
        />
      </svg>

      {/* Subtle radial sheen */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.45),transparent_70%)]"
        aria-hidden="true"
      />

      {/* Centered White Line Motif */}
      <div className="relative z-10 w-[55%] h-[55%] max-w-[120px] max-h-[120px] opacity-80 group-hover/tile:opacity-95 transition-transform duration-600 motion-safe:group-hover/tile:rotate-3 motion-safe:group-hover/tile:scale-104">
        <MotifSVG motif={motif} drawOnLoad={drawOnLoad} />
      </div>
    </div>
  );
};

export default ProjectTile;
