type SectionKey =
  | "hero"
  | "work"
  | "experience"
  | "education"
  | "certifications"
  | "skills"
  | "connect"
  | "contact";

type DoodlePlacement = {
  id: string;
  top: string;
  left: string;
  size: number;
  rotate: number;
  viewBox: string;
  paths: React.ReactNode;
};

const DOODLES: Record<SectionKey, DoodlePlacement[]> = {
  hero: [
    {
      id: "neural-net",
      top: "14%",
      left: "4%",
      size: 56,
      rotate: -10,
      viewBox: "0 0 44 38",
      paths: (
        <>
          <circle cx="5" cy="7" r="2.6" />
          <circle cx="5" cy="19" r="2.6" />
          <circle cx="5" cy="31" r="2.6" />
          <circle cx="22" cy="12" r="2.6" />
          <circle cx="22" cy="26" r="2.6" />
          <circle cx="38" cy="19" r="2.6" />
          <path d="M7.6 7.8L19.4 11.4M7.6 8.5L19.4 24.5M7.6 19L19.4 12.8M7.6 19L19.4 25.2M7.6 30L19.4 13.4M7.6 30.4L19.4 26.6M24.6 12.8L35.4 18M24.6 25.2L35.4 20" />
        </>
      ),
    },
    {
      id: "llm-prompt",
      top: "74%",
      left: "6%",
      size: 48,
      rotate: 8,
      viewBox: "0 0 36 32",
      paths: (
        <>
          <rect x="2" y="3" width="32" height="19" rx="4" />
          <path d="M8 10l4 3-4 3M15 16h8" />
          <path d="M5 27h7M15 27h7M25 27h6" />
        </>
      ),
    },
    {
      id: "genai-sparkle",
      top: "16%",
      left: "90%",
      size: 44,
      rotate: -12,
      viewBox: "0 0 32 32",
      paths: (
        <>
          <path d="M15 2l2.6 8.4L26 13l-8.4 2.6L15 24l-2.6-8.4L4 13l8.4-2.6Z" />
          <circle cx="26" cy="5" r="1.8" />
          <path d="M5 25v4M3 27h4" />
        </>
      ),
    },
    {
      id: "tensor-matrix",
      top: "78%",
      left: "88%",
      size: 42,
      rotate: 11,
      viewBox: "0 0 32 28",
      paths: (
        <>
          <path d="M8 3H3v22h5M24 3h5v22h-5" />
          <circle cx="11" cy="10" r="1.5" />
          <circle cx="21" cy="10" r="1.5" />
          <circle cx="11" cy="18" r="1.5" />
          <circle cx="21" cy="18" r="1.5" />
        </>
      ),
    },
  ],
  work: [
    {
      id: "rag-pipeline",
      top: "18%",
      left: "3%",
      size: 50,
      rotate: -9,
      viewBox: "0 0 38 30",
      paths: (
        <>
          <path d="M4 3h11l5 5v18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
          <path d="M15 3v5h5M6 14h9M6 19h6M23 16h11M30 12l4 4-4 4" />
        </>
      ),
    },
    {
      id: "multi-agent",
      top: "64%",
      left: "4%",
      size: 52,
      rotate: 7,
      viewBox: "0 0 36 32",
      paths: (
        <>
          <circle cx="18" cy="6" r="3.6" />
          <circle cx="7" cy="25" r="3.6" />
          <circle cx="29" cy="25" r="3.6" />
          <path d="M15.6 9L9 21.4M20.4 9L27 21.4M11 25h14" />
          <path d="M16 23l2.2 2-2.2 2" />
        </>
      ),
    },
    {
      id: "cv-reticle",
      top: "44%",
      left: "91%",
      size: 46,
      rotate: -6,
      viewBox: "0 0 32 32",
      paths: (
        <>
          <path d="M3 9V3h6M23 3h6v6M29 23v6h-6M9 29H3v-6" />
          <circle cx="16" cy="16" r="4.5" />
          <path d="M16 8v2.5M16 21.5V24M8 16h2.5M21.5 16H24" />
        </>
      ),
    },
    {
      id: "vector-db",
      top: "84%",
      left: "89%",
      size: 44,
      rotate: 12,
      viewBox: "0 0 32 32",
      paths: (
        <>
          <ellipse cx="16" cy="7" rx="11" ry="4" />
          <path d="M5 7v16c0 2.2 4.9 4 11 4s11-1.8 11-4V7" />
          <path d="M5 15c0 2.2 4.9 4 11 4s11-1.8 11-4" />
        </>
      ),
    },
  ],
  experience: [
    {
      id: "attention-grid",
      top: "20%",
      left: "4%",
      size: 46,
      rotate: -11,
      viewBox: "0 0 30 30",
      paths: (
        <>
          <rect x="3" y="3" width="24" height="24" rx="3" />
          <path d="M11 3v24M19 3v24M3 11h24M3 19h24" />
          <circle cx="7" cy="7" r="1.5" />
          <circle cx="15" cy="15" r="1.5" />
          <circle cx="23" cy="23" r="1.5" />
        </>
      ),
    },
    {
      id: "gpu-die",
      top: "72%",
      left: "90%",
      size: 48,
      rotate: 9,
      viewBox: "0 0 32 32",
      paths: (
        <>
          <rect x="8" y="8" width="16" height="16" rx="2" />
          <rect x="12" y="12" width="8" height="8" rx="1" />
          <path d="M12 3v5M16 3v5M20 3v5M12 24v5M16 24v5M20 24v5M3 12h5M3 16h5M3 20h5M24 12h5M24 16h5M24 20h5" />
        </>
      ),
    },
    {
      id: "loss-curve",
      top: "76%",
      left: "5%",
      size: 48,
      rotate: 6,
      viewBox: "0 0 34 30",
      paths: (
        <>
          <path d="M4 25V4M4 25h26" />
          <path d="M7 7c4 0 5 11 10 13.5s7 1.5 11 1.5" />
          <circle cx="25" cy="22" r="2" />
        </>
      ),
    },
  ],
  education: [
    {
      id: "decision-tree",
      top: "22%",
      left: "4%",
      size: 48,
      rotate: 10,
      viewBox: "0 0 34 32",
      paths: (
        <>
          <circle cx="15" cy="5" r="3" />
          <circle cx="7" cy="17" r="3" />
          <circle cx="23" cy="17" r="3" />
          <circle cx="18" cy="28" r="2.8" />
          <circle cx="28" cy="28" r="2.8" />
          <path d="M13.2 7.5L8.6 14.5M16.8 7.5L21.4 14.5M21.8 19.6L19 25.4M24.2 19.6L27 25.4" />
        </>
      ),
    },
    {
      id: "gaussian-curve",
      top: "68%",
      left: "90%",
      size: 50,
      rotate: -8,
      viewBox: "0 0 34 28",
      paths: (
        <>
          <path d="M3 23h28" />
          <path d="M5 22c4.5 0 5.5-15 12-15s7.5 15 12 15" />
          <path d="M17 7v16" strokeDasharray="2 2" />
        </>
      ),
    },
    {
      id: "cosine-angle",
      top: "74%",
      left: "5%",
      size: 44,
      rotate: -12,
      viewBox: "0 0 30 30",
      paths: (
        <>
          <path d="M5 24V6M5 24h20M5 24L21 10" />
          <path d="M17 10h4v4" />
          <path d="M5 16c3.5-1 5.5 1 7 3.5" />
        </>
      ),
    },
  ],
  certifications: [
    {
      id: "sigmoid-fn",
      top: "20%",
      left: "4%",
      size: 46,
      rotate: 8,
      viewBox: "0 0 32 28",
      paths: (
        <>
          <path d="M4 23V4M4 23h24" />
          <path d="M6 21c6 0 7-15 19-15" />
        </>
      ),
    },
    {
      id: "embedding-axes",
      top: "66%",
      left: "90%",
      size: 48,
      rotate: 11,
      viewBox: "0 0 32 32",
      paths: (
        <>
          <path d="M16 3v19M16 22l11 6M16 22L5 28" />
          <circle cx="21" cy="12" r="1.6" />
          <circle cx="10" cy="16" r="1.6" />
          <circle cx="22" cy="21" r="1.6" />
        </>
      ),
    },
    {
      id: "dag-flow",
      top: "78%",
      left: "4%",
      size: 48,
      rotate: -7,
      viewBox: "0 0 36 28",
      paths: (
        <>
          <rect x="2" y="10" width="8" height="8" rx="2" />
          <rect x="14" y="3" width="8" height="8" rx="2" />
          <rect x="14" y="17" width="8" height="8" rx="2" />
          <rect x="26" y="10" width="8" height="8" rx="2" />
          <path d="M10 13l4-5M10 15l4 5M22 8l4 5M22 20l4-5" />
        </>
      ),
    },
  ],
  skills: [
    {
      id: "code-lambda",
      top: "18%",
      left: "4%",
      size: 46,
      rotate: -13,
      viewBox: "0 0 32 22",
      paths: <path d="M9 4L3 11l6 7M23 4l6 7-6 7M18 2l-4 18" />,
    },
    {
      id: "signal-wave",
      top: "52%",
      left: "91%",
      size: 48,
      rotate: 9,
      viewBox: "0 0 34 26",
      paths: <path d="M2 13h6l4-8 5 16 4-8h11" />,
    },
    {
      id: "microservice-hex",
      top: "80%",
      left: "5%",
      size: 46,
      rotate: 7,
      viewBox: "0 0 30 30",
      paths: (
        <>
          <path d="M15 3l10 5.5v11L15 25 5 19.5v-11z" />
          <circle cx="15" cy="14" r="3.2" />
          <path d="M15 3v7.8M5 8.5l7.2 4M25 8.5l-7.2 4" />
        </>
      ),
    },
    {
      id: "nabla-grad",
      top: "84%",
      left: "88%",
      size: 40,
      rotate: -10,
      viewBox: "0 0 32 24",
      paths: (
        <>
          <path d="M3 5h14l-7 13z" />
          <path d="M21 8h8M25 4v8" />
        </>
      ),
    },
  ],
  connect: [
    {
      id: "knowledge-graph",
      top: "24%",
      left: "4%",
      size: 48,
      rotate: -8,
      viewBox: "0 0 34 30",
      paths: (
        <>
          <circle cx="8" cy="9" r="3" />
          <circle cx="26" cy="7" r="2.6" />
          <circle cx="19" cy="23" r="3.2" />
          <path d="M11 8.5L23.4 7.3M10 11.4L16.8 20.5M24.8 9.4L20.4 20" />
        </>
      ),
    },
    {
      id: "webhook-pulse",
      top: "72%",
      left: "90%",
      size: 46,
      rotate: 10,
      viewBox: "0 0 32 32",
      paths: (
        <>
          <circle cx="8" cy="24" r="2.5" />
          <path d="M8 16a8 8 0 0 1 8 8M8 9a15 15 0 0 1 15 15" />
        </>
      ),
    },
  ],
  contact: [
    {
      id: "feedback-loop",
      top: "22%",
      left: "4%",
      size: 44,
      rotate: -9,
      viewBox: "0 0 32 32",
      paths: (
        <>
          <path d="M22 8a9 9 0 0 0-14 4M10 24a9 9 0 0 0 14-4" />
          <path d="M22 4v4h-4M10 28v-4h4" />
        </>
      ),
    },
    {
      id: "vector-send",
      top: "68%",
      left: "91%",
      size: 44,
      rotate: 12,
      viewBox: "0 0 30 30",
      paths: (
        <>
          <path d="M26 4L13 17M26 4l-8 22-5-9-9-5z" />
        </>
      ),
    },
  ],
};

export function SectionDoodles({ section }: { section: SectionKey }) {
  const items = DOODLES[section];
  return (
    <div className="section-doodles" aria-hidden="true">
      {items.map((item) => (
        <svg
          key={item.id}
          className="doodle-item"
          viewBox={item.viewBox}
          width={item.size}
          height={item.size}
          focusable="false"
          style={{
            top: item.top,
            left: item.left,
            transform: `rotate(${item.rotate}deg)`,
          }}
        >
          {item.paths}
        </svg>
      ))}
    </div>
  );
}
