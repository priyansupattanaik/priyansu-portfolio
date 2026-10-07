import { memo } from "react";
import { motion, type Variants } from "framer-motion";
import { Clock, MapPin, ArrowUpRight } from "lucide-react";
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

const Experience = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section id="experience" className="section-pad">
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
            <span>Trajectory</span>
          </span>
          <h2 className="section-title">Industry Impact &amp; Engineering Experience.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Experience Stacked Rows: Generous whitespace and light card surfaces */}
        <div className="space-y-6">
          {data.experience.map((exp) => (
            <motion.div
              key={exp.id}
              variants={fadeUp}
              className="card-sarvam p-8 sm:p-10 transition-all duration-300"
            >
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-normal text-[#1F1F1F] tracking-tight">
                    {exp.title}
                  </h3>
                  <p className="mt-1.5 text-sm sm:text-base font-medium text-stone-600">
                    <span className="text-saffron-600">@</span> {exp.company}
                  </p>
                </div>
                <div className="flex flex-row sm:flex-col flex-wrap sm:items-end gap-2 shrink-0">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-saffron-200 bg-saffron-50 px-3 py-1 text-xs font-mono font-medium text-saffron-800">
                    <Clock size={11} strokeWidth={1.5} />
                    {exp.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-[#F5F5F5] px-3 py-1 text-xs font-mono text-stone-600">
                    <MapPin size={11} strokeWidth={1.5} />
                    {exp.location}
                  </span>
                </div>
              </div>

              {/* Bullet points */}
              <ul className="space-y-3.5 mb-8">
                {exp.description.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                    <span className="mt-[9px] h-1.5 w-1.5 rounded-full bg-saffron-500 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              {exp.website && (
                <div className="pt-4 border-t border-stone-200/80">
                  <a
                    href={exp.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sarvam-secondary text-xs px-4 py-2 inline-flex items-center gap-2"
                  >
                    <span>Visit Company</span>
                    <ArrowUpRight size={13} className="text-saffron-600" />
                  </a>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default memo(Experience);
