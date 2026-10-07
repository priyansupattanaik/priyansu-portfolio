import { memo } from "react";
import { ArrowUpRight } from "lucide-react";
import data from "../data/data.tsx";

const About = () => {
  return (
    <section id="about" className="w-full">
      <h2 className="font-display text-[28px] sm:text-[32px] text-[#1C1C1C] font-normal tracking-tight mb-8 sm:mb-10">
        About
      </h2>

      {/* 2-3 short factual sentences */}
      <div className="max-w-2xl text-[16px] sm:text-[17px] text-[#1C1C1C] leading-[1.6] space-y-4">
        <p>
          I am a software developer with a degree in Electronics and Telecommunication from Trident Academy of Technology, currently pursuing advanced computing at CDAC Mumbai.
        </p>
        <p>
          Previously at Indoplus, I developed internal HRMS dashboards, recruitment systems, and data parsing pipelines deployed on AWS.
        </p>
        <p>
          I focus on building backend services, web applications, and developer tools with Python, React, and PostgreSQL.
        </p>
      </div>

      {/* Skills: one line per group, comma-separated, no cards */}
      <div className="mt-10 pt-8 border-t border-[#E7E7E5] space-y-3 font-mono text-xs">
        {data.skills.map((group) => (
          <div key={group.name} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
            <span className="w-40 text-[#6B6B6B] shrink-0 font-medium">
              {group.name}:
            </span>
            <span className="text-[#1C1C1C]">
              {group.skills.map((s) => s.name).join(", ")}
            </span>
          </div>
        ))}
      </div>

      {/* Certifications: compact list underneath (name · issuer · year, linked if URL exists) */}
      <div className="mt-10 pt-8 border-t border-[#E7E7E5]">
        <h3 className="font-mono text-xs text-[#6B6B6B] uppercase tracking-wider mb-4 font-medium">
          Certifications
        </h3>
        <ul className="space-y-2 text-xs font-mono">
          {data.certifications.slice(0, 8).map((cert) => {
            const year = cert.date ? cert.date.slice(0, 4) : "";
            return (
              <li key={cert.id} className="flex flex-wrap items-baseline gap-2 text-[#1C1C1C]">
                {cert.verificationUrl ? (
                  <a
                    href={cert.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#D96A32] transition-colors link-underline"
                  >
                    <span>{cert.title}</span>
                    <ArrowUpRight size={11} className="text-[#6B6B6B]" />
                  </a>
                ) : (
                  <span>{cert.title}</span>
                )}
                <span className="text-[#E7E7E5]">·</span>
                <span className="text-[#6B6B6B]">{cert.issuer}</span>
                {year && (
                  <>
                    <span className="text-[#E7E7E5]">·</span>
                    <span className="text-[#6B6B6B]">{year}</span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default memo(About);
