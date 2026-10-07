import { memo } from "react";
import { motion, type Variants } from "framer-motion";
import { Clock, MapPin, GraduationCap } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0, duration: 0.5 } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const Education = () => {
  const { data } = usePortfolio();
  if (!data?.education?.length) return null;

  return (
    <section id="education" className="section-pad">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        {/* Header */}
        <motion.div variants={fadeUp} className="mb-12 sm:mb-16">
          <span className="section-eyebrow">Academic</span>
          <h2 className="section-title">Education & Foundational Studies.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Education Cards */}
        <div className="space-y-6">
          {data.education.map((edu) => {
            return (
              <motion.div
                key={edu.id}
                variants={fadeUp}
                className="card-dark p-6 sm:p-10 transition-all duration-300"
              >
                <div className="flex items-start gap-4 mb-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-[#0A84FF]">
                    <GraduationCap size={18} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F5F5F7] tracking-tight leading-snug">
                      {edu.degree}
                    </h3>
                    <p className="mt-1 text-sm text-[#A1A1A6] font-medium">{edu.school}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-[#0A84FF]">
                    <Clock size={10} strokeWidth={1.5} />
                    {edu.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-[#6E6E73]">
                    <MapPin size={10} strokeWidth={1.5} />
                    {edu.location}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
};

export default memo(Education);
