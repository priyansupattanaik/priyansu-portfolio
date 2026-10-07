import { memo } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import defaultData from "../data/data.tsx";
import { useScrollTo } from "../hooks/useScrollTo";

const Home = () => {
  const { data } = usePortfolio();
  const scrollTo = useScrollTo();
  const displayData = data || defaultData;
  const fullName = displayData.personalInfo.name;

  return (
    <section
      id="home"
      className="relative min-h-[85dvh] flex flex-col justify-center overflow-hidden bg-black text-[#F5F5F7]"
    >
      <div className="w-full max-w-[1040px] mx-auto px-6 sm:px-8 pt-20 pb-16">
        <div className="max-w-3xl text-left">
          {/* Sparse Eyebrow */}
          <div className="inline-flex items-center gap-2 mb-8 text-[11px] font-mono uppercase tracking-[0.22em] text-[#A1A1A6]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0A84FF]" />
            Full-Stack &amp; Systems Engineer · India
          </div>

          {/* Large Editorial Left-Aligned Headline */}
          <h1 className="font-display text-[clamp(2.75rem,7vw,5.75rem)] font-semibold tracking-[-0.04em] text-[#F5F5F7] leading-[1.04]">
            {fullName}
            <span className="text-[#0A84FF]">.</span>
          </h1>

          {/* Editorial lead paragraph */}
          <p className="mt-8 text-xl sm:text-2xl text-[#A1A1A6] font-normal leading-relaxed tracking-tight max-w-2xl">
            Building scalable web applications, distributed systems, and developer tooling with quiet precision.
          </p>

          {/* Actions & Meta in a single calm horizontal row */}
          <div className="mt-12 flex flex-wrap items-center gap-6 text-sm font-mono">
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("projects");
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F5F5F7] text-black font-sans font-medium text-xs hover:bg-white transition-colors"
            >
              <span>Selected Work</span>
              <ArrowDown size={13} strokeWidth={2} />
            </a>

            <a
              href={displayData.personalInfo.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[#A1A1A6] hover:text-[#F5F5F7] transition-colors"
            >
              <span>Resume</span>
              <ArrowUpRight size={13} className="text-[#0A84FF]" />
            </a>

            <span className="hidden sm:inline-block h-3 w-[1px] bg-white/[0.12]" />

            <span className="text-xs text-[#6E6E73]">
              Bhubaneswar &amp; Mumbai, India
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(Home);
