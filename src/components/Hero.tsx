import { memo } from "react";
import { ArrowUpRight } from "lucide-react";
import ProjectTile from "./ProjectTile";

const Hero = () => {
  return (
    <section id="hero" className="w-full pt-12 sm:pt-20 pb-8 sm:pb-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
        {/* Left text block: exactly 3 lines + links row */}
        <div className="md:col-span-7 flex flex-col justify-center">
          {/* Line 1 (large): Priyansu Pattanaik */}
          <h1 className="hero-fade-1 font-display text-[40px] sm:text-[56px] lg:text-[68px] font-normal text-[#1C1C1C] leading-[1.05] tracking-tight">
            Priyansu Pattanaik
          </h1>

          {/* Line 2 (medium, muted): Full Stack Developer */}
          <p className="hero-fade-2 mt-2 font-display text-[20px] sm:text-[24px] text-[#6B6B6B] font-normal">
            Full Stack Developer
          </p>

          {/* Line 3 (one short sentence, body size): factual */}
          <p className="hero-fade-3 mt-4 text-[16px] sm:text-[17px] text-[#1C1C1C] leading-[1.5] max-w-xl">
            I build web apps and AI tools with React, FastAPI and Postgres. Currently at CDAC Mumbai.
          </p>

          {/* Links row: Resume · GitHub · LinkedIn · Email */}
          <div className="hero-fade-4 mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-mono text-[#1C1C1C]">
            <a
              href="/resume/Priyansu.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#D96A32] transition-colors link-underline"
            >
              <span>Resume</span>
              <ArrowUpRight size={13} className="text-[#6B6B6B]" />
            </a>
            <span className="text-[#E7E7E5]">·</span>
            <a
              href="https://github.com/priyansupattanaik"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#D96A32] transition-colors link-underline"
            >
              <span>GitHub</span>
              <ArrowUpRight size={13} className="text-[#6B6B6B]" />
            </a>
            <span className="text-[#E7E7E5]">·</span>
            <a
              href="https://linkedin.com/in/priyansupattanaik"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#D96A32] transition-colors link-underline"
            >
              <span>LinkedIn</span>
              <ArrowUpRight size={13} className="text-[#6B6B6B]" />
            </a>
            <span className="text-[#E7E7E5]">·</span>
            <a
              href="mailto:priyansupattanaikwork@gmail.com"
              className="inline-flex items-center gap-1 hover:text-[#D96A32] transition-colors link-underline"
            >
              <span>Email</span>
              <ArrowUpRight size={13} className="text-[#6B6B6B]" />
            </a>
          </div>
        </div>

        {/* Right visual tile: rounded rectangle ~20px, soft grainy gradient + original white line motif that draws on load */}
        <div className="hero-fade-tile md:col-span-5 flex justify-start md:justify-end">
          <div className="w-full max-w-[340px] aspect-[4/3] rounded-[20px] overflow-hidden shadow-xs">
            <ProjectTile
              gradient="saffron"
              motif="lotus"
              drawOnLoad={true}
              className="w-full h-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(Hero);
