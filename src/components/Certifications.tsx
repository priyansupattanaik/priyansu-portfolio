import { motion } from "framer-motion";
import { FileCheck, ShieldCheck, ArrowUpRight } from "lucide-react";
import IconContainer from "./ui/IconContainer";
import { usePortfolio } from "../hooks/usePortfolio";
import { techContainer, techItem } from "../utils/tech-animations";
import SectionHeader from "./ui/SectionHeader";

const Certifications = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  const handleVerify = (url: string) => {
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleKeyDown = (event: React.KeyboardEvent, url: string) => {
    if (url && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      handleVerify(url);
    }
  };

  return (
    <section id="certifications" className="section-pad">
      <motion.div
        variants={techContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <SectionHeader title={data.personalInfo.sectionTitles.certifications} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {data.certifications.map((cert) => (
            <motion.div
              key={cert.id}
              variants={techItem}
              onClick={() => handleVerify(cert.verificationUrl)}
              onKeyDown={(event) => handleKeyDown(event, cert.verificationUrl)}
              role={cert.verificationUrl ? "link" : undefined}
              tabIndex={cert.verificationUrl ? 0 : undefined}
              aria-label={cert.verificationUrl ? `Verify ${cert.title}` : undefined}
              className={`group relative ${cert.verificationUrl ? "cursor-pointer" : "cursor-default"}`}
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-500" />
              <div className="relative h-full glass-card-interactive p-5 sm:p-8 flex flex-col justify-between">
                <div className="flex justify-between items-start mb-6">
                  <IconContainer className="p-2.5">
                    <FileCheck size={20} strokeWidth={1.5} />
                  </IconContainer>
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-[10px] font-mono text-green-500 uppercase tracking-wide">
                    <ShieldCheck size={10} strokeWidth={1.5} />
                    <span>{cert.verificationUrl ? "Verified" : "No verification link"}</span>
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
                      {cert.verificationUrl ? "Verify Credential" : "Credential details unavailable"}
                      {cert.verificationUrl && <ArrowUpRight size={10} strokeWidth={1.5} />}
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
