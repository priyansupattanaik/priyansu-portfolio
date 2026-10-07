import { memo } from "react";
import { motion, type Variants } from "framer-motion";
import { Clock, MapPin, ArrowUpRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0, duration: 0.5 } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const Experience = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section id="experience" className="section-pad">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        {/* Header */}
        <motion.div variants={fadeUp} className="mb-12 sm:mb-16">
          <span className="section-eyebrow">Career</span>
          <h2 className="section-title">Industry Impact & Engineering Experience.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Experience Timeline Rows */}
        <div className="space-y-6">
          {data.experience.map((exp) => (
            <motion.div
              key={exp.id}
              variants={fadeUp}
              className="card-dark p-6 sm:p-10 transition-all duration-300 relative overflow-hidden"
            >
              {/* Subtle top inner hairline highlight */}
              <div className="relative z-10">
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F5F5F7] tracking-tight">
                      {exp.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#A1A1A6]">
                      <span className="text-[#0A84FF]">@</span> {exp.company}
                    </p>
                  </div>
                  <div className="flex flex-row sm:flex-col flex-wrap sm:items-end gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-[#0A84FF]">
                      <Clock size={10} strokeWidth={1.5} />
                      {exp.duration}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-[#6E6E73]">
                      <MapPin size={10} strokeWidth={1.5} />
                      {exp.location}
                    </span>
                  </div>
                </div>

                {/* Bullet points */}
                <ul className="space-y-3 mb-8">
                  {exp.description.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-[#A1A1A6] leading-relaxed">
                      <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-[#0A84FF] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                {exp.website && (
                  <a
                    href={exp.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono uppercase tracking-wider"
                  >
                    <span>Visit Company</span>
                    <ArrowUpRight size={13} className="text-[#0A84FF]" />
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default memo(Experience);
