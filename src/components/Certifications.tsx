import { motion } from "framer-motion";
import { Award, ShieldCheck, ExternalLink } from "lucide-react";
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
          <h2 className="text-3xl md:text-5xl font-bold font-mono tracking-tighter text-primary/80">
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
              <div className="relative h-full bg-card/80 backdrop-blur-sm border border-border rounded-lg p-6 hover:border-primary/40 transition-all duration-300 flex flex-col justify-between">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-primary/10 rounded-md border border-primary/20 text-primary group-hover:text-primary/80 transition-colors">
                    <Award size={24} />
                  </div>
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-[10px] font-mono text-green-500 uppercase tracking-wide">
                    <ShieldCheck size={10} />
                    <span>Verified</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {cert.title}
                    </h3>
                    <p className="text-sm font-mono text-muted-foreground mt-1">
                      ISSUER: {cert.issuer}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-border flex items-center justify-between text-xs font-mono text-muted-foreground">
                    <span>DATE: {cert.date}</span>
                    <span className="flex items-center gap-1 group-hover:text-foreground transition-colors">
                      VERIFY_HASH <ExternalLink size={10} />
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
