import { memo } from "react";
import { usePortfolio } from "../hooks/usePortfolio";

const Skills = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section id="skills" className="section-pad w-full">
      <div className="w-full">
        {/* Editorial Section Header */}
        <div className="mb-14 sm:mb-20">
          <span className="section-eyebrow">Capabilities</span>
          <h2 className="section-title">Technical Skills.</h2>
          <div className="section-rule" />
        </div>

        {/* Quiet grouped text lists (no bento cards, no pills) */}
        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {data.skills.map((category) => (
            <div
              key={category.name}
              className="py-8 sm:py-10 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-4 md:gap-8 items-baseline"
            >
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#A1A1A6]">
                {category.name}
              </h3>
              <p className="text-base sm:text-lg text-[#F5F5F7] font-normal leading-relaxed tracking-tight">
                {category.skills.map((s) => s.name).join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(Skills);
