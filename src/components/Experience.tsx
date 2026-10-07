import { memo } from "react";
import data from "../data/data.tsx";

const Experience = () => {
  return (
    <section id="experience" className="w-full">
      <h2 className="font-display text-[28px] sm:text-[32px] text-[#1C1C1C] font-normal tracking-tight mb-8 sm:mb-10">
        Experience
      </h2>

      {/* Experience rows */}
      <div className="border-t border-[#E7E7E5] divide-y divide-[#E7E7E5]">
        {data.experience.map((exp) => (
          <div
            key={exp.id}
            className="py-6 flex flex-col md:flex-row md:items-baseline justify-between gap-3 md:gap-8"
          >
            <div className="md:w-1/3 shrink-0">
              <h3 className="font-display text-lg sm:text-xl text-[#1C1C1C] font-normal">
                {exp.title}
              </h3>
              <p className="text-sm text-[#6B6B6B] mt-0.5">
                {exp.company}
              </p>
            </div>

            <div className="md:w-1/2 flex-1">
              <p className="text-[15px] text-[#1C1C1C] leading-relaxed">
                {exp.description[0]}
              </p>
            </div>

            <div className="md:w-1/6 shrink-0 md:text-right font-mono text-xs text-[#6B6B6B]">
              {exp.duration}
            </div>
          </div>
        ))}

        {/* Education rows in same style */}
        {data.education.map((edu) => (
          <div
            key={edu.id}
            className="py-6 flex flex-col md:flex-row md:items-baseline justify-between gap-3 md:gap-8"
          >
            <div className="md:w-1/3 shrink-0">
              <h3 className="font-display text-lg sm:text-xl text-[#1C1C1C] font-normal">
                {edu.degree}
              </h3>
              <p className="text-sm text-[#6B6B6B] mt-0.5">
                {edu.school}
              </p>
            </div>

            <div className="md:w-1/2 flex-1">
              <p className="text-[15px] text-[#1C1C1C] leading-relaxed">
                {edu.location}
              </p>
            </div>

            <div className="md:w-1/6 shrink-0 md:text-right font-mono text-xs text-[#6B6B6B]">
              {edu.duration}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default memo(Experience);
