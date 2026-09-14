import { memo } from "react";
import { motion, type Variants } from "framer-motion";
import { Clock, MapPin, ArrowUpRight, Briefcase } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.75, ease: EASE } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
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
        <motion.div variants={fadeUp} className="mb-14">
          <span className="section-eyebrow">
            <Briefcase size={10} className="text-primary" />
            Experience
          </span>
          <h2 className="section-title">Where I've worked.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Experience cards */}
        <div className="space-y-6">
          {data.experience.map((exp) => (
            <motion.div
              key={exp.id}
              variants={fadeUp}
              className="group relative card-dark overflow-hidden p-6 sm:p-10"
            >
              {/* Gold left accent border */}
              <div
                className="absolute inset-y-0 left-0 w-[3px] bg-primary opacity-60 group-hover:opacity-100 transition-opacity duration-300"
                style={{ boxShadow: "2px 0 16px hsl(var(--primary) / 0.3)" }}
              />

              {/* Subtle gold orb watermark */}
              <div
                className="absolute -top-12 -right-12 w-48 h-48 rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                style={{ background: "radial-gradient(circle, hsl(var(--primary) / 0.07) 0%, transparent 70%)" }}
              />

              <div className="relative z-10">
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                      {exp.title}
                    </h3>
                    <p className="mt-1.5 text-muted-foreground font-medium">
                      <span className="text-primary">@</span> {exp.company}
                    </p>
                  </div>
                  <div className="flex flex-row sm:flex-col flex-wrap sm:items-end gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-primary">
                      <Clock size={9} strokeWidth={1.5} />
                      {exp.duration}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                      <MapPin size={9} strokeWidth={1.5} />
                      {exp.location}
                    </span>
                  </div>
                </div>

                {/* Bullet points */}
                <ul className="space-y-3 mb-8">
                  {exp.description.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground leading-relaxed">
                      <span className="mt-[3px] text-primary text-xs shrink-0">→</span>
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
                    className="group/btn btn-ghost inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-mono uppercase tracking-[0.1em]"
                  >
                    Visit Website
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5">
                      <ArrowUpRight size={12} className="text-primary" />
                    </span>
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
