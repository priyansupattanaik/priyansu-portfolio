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
  Terminal,
  Link as LinkIcon,
} from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";

const Footer = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Helper to dynamically match icons based on the name
  const getIcon = (linkName: string) => {
    const name = linkName?.toLowerCase() || "";
    if (name.includes("github")) return <Github size={18} strokeWidth={1.5} />;
    if (name.includes("linkedin")) return <Linkedin size={18} strokeWidth={1.5} />;
    if (name.includes("twitter") || name.includes("x"))
      return <Twitter size={18} strokeWidth={1.5} />;
    if (name.includes("mail") || name.includes("email"))
      return <Mail size={18} strokeWidth={1.5} />;
    if (name.includes("instagram")) return <Instagram size={18} strokeWidth={1.5} />;
    if (name.includes("youtube")) return <Youtube size={18} strokeWidth={1.5} />;
    if (name.includes("facebook")) return <Facebook size={18} strokeWidth={1.5} />;
    if (name.includes("gitlab")) return <Gitlab size={18} strokeWidth={1.5} />;
    if (name.includes("medium")) return <LinkIcon size={18} strokeWidth={1.5} />;
    if (name.includes("web") || name.includes("site"))
      return <Globe size={18} strokeWidth={1.5} />;
    return <ExternalLink size={18} strokeWidth={1.5} />;
  };

  // Animation variants for staggered entrance
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 260,
        damping: 20,
      },
    },
  };

  return (
    <footer className="relative bg-background/50 border-t border-border/40 pt-24 pb-12 overflow-hidden backdrop-blur-sm">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(59,130,246,0.05),transparent_60%)] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-50" />

      <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col items-center">
        {/* Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-center gap-3 mb-12 text-muted-foreground"
        >
          <span className="text-2xl font-brand italic font-bold text-foreground">
            {data.personalInfo.name}
          </span>
        </motion.div>

        {/* Social Links Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="flex flex-wrap justify-center gap-4 mb-16"
        >
          {data.socialLinks && data.socialLinks.length > 0 ? (
            data.socialLinks.map((link, index) => (
              <motion.a
                key={link.id || index}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="group relative flex items-center justify-center p-3 rounded-full border border-border bg-card/50 hover:bg-card hover:border-primary/50 text-muted-foreground hover:text-primary transition-all duration-300 w-12 h-12"
                aria-label={link.name}
              >
                <span className="relative z-10">{link.icon || getIcon(link.id || link.name)}</span>

                {/* Tooltip */}
                <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-sans font-medium rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap shadow-lg">
                  {link.name}
                </span>

                {/* Glow */}
                <span className="absolute inset-0 rounded-full bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity blur-md" />
              </motion.a>
            ))
          ) : (
            <div className="text-muted-foreground font-sans text-sm">
              No connections available
            </div>
          )}
        </motion.div>

        {/* Footer Bottom Bar */}
        <div className="w-full max-w-2xl flex flex-col md:flex-row items-center justify-between gap-6 pt-8 border-t border-border/40 text-[10px] md:text-xs font-sans font-medium text-muted-foreground/60">
          <div className="flex items-center gap-4">
            <p>
              © {new Date().getFullYear()} {data.personalInfo.name}. All rights reserved.
            </p>
          </div>

          <button
            onClick={scrollToTop}
            className="group flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 hover:bg-primary/10 hover:text-primary transition-all duration-300"
          >
            <span className="tracking-wide">Scroll to Top</span>
            <ChevronUp
              size={14}
              strokeWidth={1.5}
              className="group-hover:-translate-y-0.5 transition-transform duration-300"
            />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
