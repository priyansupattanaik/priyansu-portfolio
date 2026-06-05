import { motion } from "framer-motion";
import { FileCheck, ShieldCheck, ArrowUpRight } from "lucide-react";
import IconContainer from "./ui/IconContainer";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";

const Certifications = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  const handleVerify = (url: string) => {
    if (url) window.open(url, "_blank");
  };

  return (
    <section id="certifications" className="py-24 px-4 max-w-7xl mx-auto">
      <motion.div
        variants={techContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <motion.div
          variants={techItem}
          className="flex items-center gap-4 mb-16"
        >
          <div className="h-px bg-primary/30 flex-1" />
          <h2 className="text-2xl md:text-4xl font-display font-medium tracking-[0.2em] uppercase text-foreground">
            {">"} {data.personalInfo.sectionTitles.certifications}
          </h2>
          <div className="h-px bg-primary/30 flex-1" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.certifications.map((cert) => (
            <motion.div
              key={cert.id}
              variants={techItem}
              onClick={() => handleVerify(cert.verificationUrl)}
              className="group relative cursor-pointer"
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-500" />
              <div className="relative h-full rounded-xl border border-white/10 dark:border-white/5 bg-card/30 backdrop-blur-md p-8 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_15px_30px_rgba(59,130,246,0.06)] transition-all duration-500 ease-out flex flex-col justify-between">
                <div className="flex justify-between items-start mb-6">
                  <IconContainer className="p-2.5">
                    <FileCheck size={20} strokeWidth={1.5} />
                  </IconContainer>
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-[10px] font-mono text-green-500 uppercase tracking-wide">
                    <ShieldCheck size={10} strokeWidth={1.5} />
                    <span>Verified</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {cert.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Issued by {cert.issuer}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-border flex items-center justify-between text-xs font-mono text-muted-foreground">
                    <span>Issued: {cert.date}</span>
                    <span className="flex items-center gap-1 group-hover:text-foreground transition-colors">
                      Verify Credential <ArrowUpRight size={10} strokeWidth={1.5} />
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default Certifications;
