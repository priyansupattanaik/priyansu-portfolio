import { memo } from "react";
import { motion, type Variants } from "framer-motion";
import { Clock, MapPin, GraduationCap } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0, duration: 0.42 } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045 } },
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
        <motion.div variants={fadeUp} className="mb-14">
          <h2 className="section-title">Education</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Cards */}
        <div className="space-y-6">
          {data.education.map((edu) => {
            const parenMatch = edu.degree.match(/\(([^)]+)\)/);
            const primary = edu.degree.split(/[,:]/)[0].trim();
            const abbr = parenMatch
              ? parenMatch[1]
              : primary.length <= 10
              ? primary
              : primary
                  .split(/\s+/)
                  .filter((w) => /^[A-Z]/.test(w))
                  .map((w) => w[0])
                  .join(".");

            return (
              <motion.div
                key={edu.id}
                variants={fadeUp}
                className="group relative card-dark overflow-hidden p-6 sm:p-10 transition-all duration-300 shadow-xl hover:shadow-2xl hover:border-primary/40"
              >
                {/* Gold left border */}
                <div
                  className="absolute inset-y-0 left-0 w-[3px] bg-primary opacity-50 group-hover:opacity-90 transition-opacity duration-300"
                  style={{ boxShadow: "2px 0 12px hsl(var(--primary) / 0.25)" }}
                />

                {/* Degree abbreviation watermark */}
                <div className="absolute bottom-4 right-6 font-display text-7xl sm:text-8xl font-black text-foreground/[0.025] group-hover:text-primary/[0.04] pointer-events-none select-none transition-colors duration-700 leading-none">
                  {abbr}
                </div>

                <div className="relative z-10">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                      <GraduationCap size={18} strokeWidth={1.5} className="text-primary" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300 leading-tight">
                        {edu.degree}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground font-medium">{edu.school}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-primary">
                      <Clock size={9} strokeWidth={1.5} />
                      {edu.duration}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                      <MapPin size={9} strokeWidth={1.5} />
                      {edu.location}
                    </span>
                  </div>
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
