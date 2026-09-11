import { motion, type Variants } from "framer-motion";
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
  Link as LinkIcon,
} from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import LinkedInBadge, { getLinkedInVanity } from "./LinkedInBadge";

const Footer = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  const linkedinUrl = data.socialLinks.find((l) => l.id === "linkedin")?.url;
  const badge = (data as { linkedinBadge?: { vanity?: string; size?: "small" | "medium" | "large" | "extra-large"; theme?: "auto" | "light" | "dark"; showBadge?: boolean } }).linkedinBadge;
  const vanity = badge?.vanity || getLinkedInVanity(linkedinUrl);
  const showBadge = badge?.showBadge !== false && !!vanity;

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

  const itemVariants: Variants = {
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
    <footer className="relative glass border-t border-white/10 pt-16 sm:pt-24 pb-[calc(3rem+env(safe-area-inset-bottom,0px))] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,hsl(var(--primary)/0.08),transparent_60%)] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl glass-divider opacity-50" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 safe-x relative z-10 flex flex-col items-center">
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
                className="group relative flex items-center justify-center p-3 rounded-full glass-badge hover:border-primary/40 text-glass-secondary hover:text-primary transition-all duration-glass ease-glass w-12 h-12 active:scale-[0.98]"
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

        {/* LinkedIn profile badge (official builder embed) */}
        {showBadge && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            className="mb-16 flex flex-col items-center gap-4"
          >
            <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
              Connect on LinkedIn
            </p>
            <LinkedInBadge
              vanity={vanity}
              size={badge?.size ?? "medium"}
              theme={badge?.theme ?? "auto"}
              name={data.personalInfo.name}
              headline={data.personalInfo.title}
              profileUrl={linkedinUrl}
            />
          </motion.div>
        )}

        {/* Footer Bottom Bar */}
        <div className="w-full max-w-2xl flex flex-col md:flex-row items-center justify-between gap-6 pt-8 border-t border-border/40 text-[10px] md:text-xs font-sans font-medium text-muted-foreground/60">
          <div className="flex items-center gap-4">
            <p>
              © {new Date().getFullYear()} {data.personalInfo.name}. All rights reserved.
            </p>
            <a
              href="/admin/"
              className="hover:text-primary transition-colors"
              aria-label="Content manager"
            >
              Manage
            </a>
          </div>

          <button
            onClick={scrollToTop}
            className="group glass-btn-secondary px-4 py-2 text-glass-secondary hover:text-primary"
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
