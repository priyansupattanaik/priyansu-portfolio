import { motion } from "framer-motion";
import {
  Github,
  Linkedin,
  Mail,
  Twitter,
  ChevronUp,
  Instagram,
  Youtube,
  Facebook,
  Globe,
  Gitlab,
  ExternalLink,
} from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";

const Footer = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Helper to dynamically match icons based on the platform name entered in Admin
  const getIcon = (platform: string) => {
    const name = platform.toLowerCase();
    if (name.includes("github")) return <Github size={20} />;
    if (name.includes("linkedin")) return <Linkedin size={20} />;
    if (name.includes("twitter") || name.includes("x"))
      return <Twitter size={20} />;
    if (name.includes("mail") || name.includes("email"))
      return <Mail size={20} />;
    if (name.includes("instagram")) return <Instagram size={20} />;
    if (name.includes("youtube")) return <Youtube size={20} />;
    if (name.includes("facebook")) return <Facebook size={20} />;
    if (name.includes("gitlab")) return <Gitlab size={20} />;
    if (name.includes("web") || name.includes("site"))
      return <Globe size={20} />;
    // Default fallback if name doesn't match
    return <ExternalLink size={20} />;
  };

  return (
    <footer className="relative bg-card border-t border-border pt-20 pb-10 overflow-hidden">
      {/* Background Grid Effect */}
      <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:30px_30px]" />

      <div className="max-w-7xl mx-auto px-4 relative z-10 flex flex-col items-center">
        {/* Dynamic Section Title (Managed in Admin > Profile) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-center gap-4 mb-12"
        >
          <div className="h-px w-12 bg-primary/30" />
          <h2 className="text-2xl md:text-3xl font-bold font-mono tracking-tighter text-primary/80">
            {">"} {data.personalInfo.sectionTitles.contact}
          </h2>
          <div className="h-px w-12 bg-primary/30" />
        </motion.div>

        {/* Dynamic Social Links Grid (Managed in Admin > Socials) */}
        {data.socialLinks && data.socialLinks.length > 0 ? (
          <div className="flex flex-wrap justify-center gap-6 mb-16">
            {data.socialLinks.map((link, index) => (
              <motion.a
                key={link.id || index}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.1, y: -4 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                className="group relative p-4 rounded-md border border-border bg-secondary/30 backdrop-blur-sm text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-secondary/80 transition-all duration-300"
              >
                {/* Glow Effect on Hover */}
                <div className="absolute inset-0 bg-primary/5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity blur-md" />

                <div className="relative flex flex-col items-center gap-2">
                  {getIcon(link.platform)}
                  <span className="text-[10px] font-mono uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-all absolute -bottom-6 whitespace-nowrap">
                    {link.platform}
                  </span>
                </div>
              </motion.a>
            ))}
          </div>
        ) : (
          <div className="mb-16 text-muted-foreground font-mono text-sm">
            // No Net_Links Established //
          </div>
        )}

        {/* Bottom Bar */}
        <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-border text-xs font-mono text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {data.personalInfo.name}. All Systems
            Normal.
          </p>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 hover:text-primary transition-colors group"
          >
            RETURN_TO_TOP
            <ChevronUp
              size={14}
              className="group-hover:-translate-y-1 transition-transform"
            />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
