import { memo } from "react";
import { usePortfolio } from "../hooks/usePortfolio";
import { ToranaArchMotif } from "./IndiaMotifs";

const Skills = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section id="skills" className="section-pad w-full">
      <div className="w-full">
        {/* Editorial Section Header */}
        <div className="mb-12 sm:mb-16">
          <span className="section-eyebrow">
            <ToranaArchMotif size={14} className="w-3.5 h-3.5 text-saffron-600" />
            <span>Capabilities</span>
          </span>
          <h2 className="section-title">Technical Mastery &amp; Systems Tooling.</h2>
          <div className="section-rule" />
        </div>

        {/* Quiet grouped text lists under Matter/Satoshi headings — NO bento chip cards, NO heavy pills */}
        <div className="divide-y divide-stone-200/80 border-y border-stone-200/80">
          {data.skills.map((category) => (
            <div
              key={category.name}
              className="py-7 sm:py-9 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 md:gap-8 items-baseline"
            >
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-saffron-700 font-semibold">
                {category.name}
              </h3>
              <p className="text-base sm:text-lg text-[#1F1F1F] font-normal leading-relaxed tracking-tight">
                {category.skills.map((s) => s.name).join("  ·  ")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(Skills);
