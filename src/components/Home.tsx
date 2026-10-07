import { memo } from "react";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import defaultData from "../data/data.tsx";
import { useScrollTo } from "../hooks/useScrollTo";
import { MandalaMotif, JaliPattern } from "./IndiaMotifs";

const Home = () => {
  const { data } = usePortfolio();
  const scrollTo = useScrollTo();
  const displayData = data || defaultData;
  const fullName = displayData.personalInfo.name;

  return (
    <section
      id="home"
      className="relative min-h-[92dvh] flex flex-col justify-center overflow-hidden bg-[#FCFCFC] text-[#1F1F1F]"
    >
      {/* ── Sarvam Hero Radial Glow: Orange (#F9730C/#FFB053) into Blue (#A5BBFC) into Soft White ── */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] sm:w-[950px] md:w-[1200px] h-[450px] sm:h-[600px] rounded-full pointer-events-none blur-[110px] sm:blur-[140px] opacity-70 animate-glow-breathe"
        style={{
          background:
            "radial-gradient(circle at 45% 45%, rgba(249, 115, 12, 0.28) 0%, rgba(255, 176, 83, 0.24) 28%, rgba(165, 187, 252, 0.22) 58%, rgba(244, 247, 255, 0.05) 80%, transparent 100%)",
        }}
        aria-hidden="true"
      />

      {/* Subtle India Jali lattice grid watermark */}
      <JaliPattern opacity={0.02} />

      <div className="relative z-10 w-[88%] md:w-10/12 2xl:max-w-[1280px] mx-auto py-16 sm:py-24">
        <div className="max-w-4xl text-left">
          {/* Subtle bilingual whisper & origin badge */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-saffron-200 bg-white/80 shadow-xs text-xs font-mono font-medium text-saffron-700 backdrop-blur-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-saffron-500 animate-pulse" />
              <span>Full-Stack &amp; Systems Engineer</span>
              <span className="text-stone-300">·</span>
              <span>Odisha &amp; Mumbai, India</span>
            </div>

            <span className="text-xs font-serif text-stone-500 tracking-wide">
              ନମସ୍କାର · ସ୍ୱାଗତମ୍ (Namaskāra)
            </span>
          </div>

          {/* Giant Sarvam-Style Display Headline (Season-Mix / Fraunces editorial energy) */}
          <h1 className="font-display text-[clamp(2.75rem,7.5vw,5.75rem)] font-normal text-[#1F1F1F] tracking-[-0.035em] leading-[1.04]">
            Engineering intelligent, resilient web systems{" "}
            <span className="italic font-light text-saffron-600">from India</span>
            <span className="text-saffron-500">.</span>
          </h1>

          {/* Calm Body / Subcopy in Matter / Satoshi font */}
          <p className="mt-8 text-lg sm:text-2xl text-[#4A4A4A] font-normal leading-relaxed tracking-tight max-w-2xl text-balance">
            I am <strong className="font-semibold text-[#1F1F1F]">{fullName}</strong> — building production web architectures, distributed systems, and developer tools grounded in clarity, speed, and real-world scale.
          </p>

          {/* Actions & Meta strip: Warm primary CTA + Secondary ghost + Decorative Gateway Motif */}
          <div className="mt-10 sm:mt-12 flex flex-wrap items-center gap-4 sm:gap-6 text-sm font-sans">
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("projects");
              }}
              className="btn-sarvam-primary px-6 py-3.5 text-sm font-medium shadow-md shadow-saffron-500/20"
            >
              <span>Explore Selected Work</span>
              <ArrowDown size={15} strokeWidth={2} />
            </a>

            <a
              href={displayData.personalInfo.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sarvam-secondary px-5 py-3.5 text-sm font-medium"
            >
              <span>Download Resume</span>
              <ArrowUpRight size={15} className="text-saffron-600" />
            </a>

            <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-stone-200 text-xs font-mono text-[#767676]">
              <MandalaMotif size={24} className="w-6 h-6 text-saffron-500/70" />
              <span>Available for 2025/2026 roles</span>
            </div>
          </div>
        </div>

        {/* Quiet Trust / Built-With Strip inspired by Sarvam */}
        <div className="mt-16 sm:mt-24 pt-8 border-t border-stone-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono text-[#767676]">
          <div className="flex items-center gap-2 text-stone-500">
            <Sparkles size={14} className="text-saffron-500" />
            <span>CORE EXPERTISE:</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-stone-600">
            <span>FastAPI &amp; Python</span>
            <span className="text-stone-300">/</span>
            <span>React &amp; TypeScript</span>
            <span className="text-stone-300">/</span>
            <span>PostgreSQL &amp; Redis</span>
            <span className="text-stone-300">/</span>
            <span>Distributed Pipelines</span>
            <span className="text-stone-300">/</span>
            <span>Cloud &amp; DevOps</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(Home);
