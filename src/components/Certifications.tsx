import { memo } from "react";
import { motion, type Variants } from "framer-motion";
import { FileCheck, ShieldCheck, Lock, ArrowUpRight, Award } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.65, ease: EASE } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const Certifications = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section id="certifications" className="section-pad">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        {/* Header */}
        <motion.div variants={fadeUp} className="mb-14">
          <span className="section-eyebrow">
            <Award size={10} className="text-primary" />
            Certifications
          </span>
          <h2 className="section-title">What I've earned.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {data.certifications.map((cert) => {
            const isVerifiable = !!cert.verificationUrl;
            return (
              <motion.div
                key={cert.id}
                variants={fadeUp}
                onClick={() => isVerifiable && window.open(cert.verificationUrl, "_blank", "noopener,noreferrer")}
                onKeyDown={(e) => {
                  if (isVerifiable && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    window.open(cert.verificationUrl, "_blank", "noopener,noreferrer");
                  }
                }}
                role={isVerifiable ? "link" : undefined}
                tabIndex={isVerifiable ? 0 : undefined}
                aria-label={isVerifiable ? `Verify ${cert.title}` : undefined}
                className={`group relative flex flex-col card-dark overflow-hidden p-5 sm:p-6 ${
                  isVerifiable ? "cursor-pointer" : "cursor-default opacity-80"
                }`}
              >
                {/* Gold specular top line on hover */}
                <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none" />

                {/* Header row */}
                <div className="flex items-start justify-between mb-5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted">
                    <FileCheck size={16} strokeWidth={1.5} className="text-primary" />
                  </div>
                  {isVerifiable ? (
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[9px] font-mono uppercase tracking-widest text-emerald-400">
                      <ShieldCheck size={9} strokeWidth={1.5} />
                      Verified
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/50">
                      <Lock size={9} strokeWidth={1.5} />
                      No link
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 space-y-2">
                  <h3 className="font-display text-sm font-bold text-foreground group-hover:text-primary transition-colors duration-250 line-clamp-2 leading-snug">
                    {cert.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {cert.issuer}
                  </p>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-[10px] font-mono text-muted-foreground">
                  <span>{cert.date}</span>
                  {isVerifiable && (
                    <span className="flex items-center gap-1 group-hover:text-primary transition-colors duration-250">
                      Verify
                      <ArrowUpRight size={10} className="group-hover:translate-x-[1px] group-hover:-translate-y-[1px] transition-transform duration-250" />
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
};

export default memo(Certifications);
