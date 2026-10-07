import { memo } from "react";
import { motion, type Variants } from "framer-motion";
import { Clock, MapPin, GraduationCap } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { ToranaArchMotif } from "./IndiaMotifs";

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
        viewport={{ once: true, margin: "-60px" }}
      >
        {/* Header */}
        <motion.div variants={fadeUp} className="mb-12 sm:mb-16">
          <span className="section-eyebrow">
            <ToranaArchMotif size={14} className="w-3.5 h-3.5 text-saffron-600" />
            <span>Foundations</span>
          </span>
          <h2 className="section-title">Education &amp; Advanced Computing.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Education Stacked Cards */}
        <div className="space-y-6">
          {data.education.map((edu) => {
            return (
              <motion.div
                key={edu.id}
                variants={fadeUp}
                className="card-sarvam p-8 sm:p-10 transition-all duration-300"
              >
                <div className="flex items-start gap-5 mb-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-saffron-200 bg-saffron-50 text-saffron-600">
                    <GraduationCap size={22} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-normal text-[#1F1F1F] tracking-tight leading-snug">
                      {edu.degree}
                    </h3>
                    <p className="mt-1 text-sm sm:text-base text-stone-600 font-medium">{edu.school}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-stone-200/70">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-saffron-200 bg-saffron-50 px-3 py-1 text-xs font-mono font-medium text-saffron-800">
                    <Clock size={11} strokeWidth={1.5} />
                    {edu.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-[#F5F5F5] px-3 py-1 text-xs font-mono text-stone-600">
                    <MapPin size={11} strokeWidth={1.5} />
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
