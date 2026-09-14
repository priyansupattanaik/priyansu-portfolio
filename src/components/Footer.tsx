import { memo } from "react";
import { motion, type Variants } from "framer-motion";
import {
  Github, Linkedin, Mail, Twitter, Instagram, Youtube,
  Facebook, Globe, Gitlab, ExternalLink, Link as LinkIcon, ChevronUp,
} from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

const socialItem: Variants = {
  hidden: { y: 16, opacity: 0, filter: "blur(4px)" },
  visible: { y: 0, opacity: 1, filter: "blur(0px)", transition: { ease: EASE, duration: 0.6 } },
};

const socialContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const getIcon = (name: string) => {
  const n = name?.toLowerCase() || "";
  if (n.includes("github")) return <Github size={18} strokeWidth={1.5} />;
  if (n.includes("linkedin")) return <Linkedin size={18} strokeWidth={1.5} />;
  if (n.includes("twitter") || n.includes("x")) return <Twitter size={18} strokeWidth={1.5} />;
  if (n.includes("mail") || n.includes("email")) return <Mail size={18} strokeWidth={1.5} />;
  if (n.includes("instagram")) return <Instagram size={18} strokeWidth={1.5} />;
  if (n.includes("youtube")) return <Youtube size={18} strokeWidth={1.5} />;
  if (n.includes("facebook")) return <Facebook size={18} strokeWidth={1.5} />;
  if (n.includes("gitlab")) return <Gitlab size={18} strokeWidth={1.5} />;
  if (n.includes("medium")) return <LinkIcon size={18} strokeWidth={1.5} />;
  if (n.includes("web") || n.includes("site")) return <Globe size={18} strokeWidth={1.5} />;
  return <ExternalLink size={18} strokeWidth={1.5} />;
};

const Footer = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  const emailLink = data.socialLinks.find(
    (l) => l.id === "email" || l.url?.startsWith("mailto:")
  )?.url;
  const emailAddress = emailLink?.replace("mailto:", "") ?? "";

  return (
    <footer id="contact" className="relative overflow-hidden border-t border-border/40">
      {/* Background orb */}
      <div
        className="absolute -bottom-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, hsl(var(--primary) / 0.07) 0%, transparent 70%)" }}
      />
      {/* Mesh grid */}
      <div className="absolute inset-0 mesh-grid opacity-15 pointer-events-none" />
      {/* Gold top divider */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 h-[1px] w-2/3 max-w-md"
        style={{ background: "linear-gradient(90deg, transparent, hsl(var(--primary) / 0.5), transparent)" }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-24 sm:pt-32 pb-10 flex flex-col items-center">

        {/* Big heading */}
        <motion.div
          initial={{ opacity: 0, y: 32, filter: "blur(10px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, ease: EASE }}
          className="text-center mb-12 sm:mb-16"
        >
          <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-primary mb-5">
            Let&apos;s connect
          </p>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[0.88] tracking-[-0.04em] text-foreground text-glow">
            Let&apos;s build something<br />
            <span className="text-primary">extraordinary.</span>
          </h2>
          {emailAddress && (
            <a
              href={`mailto:${emailAddress}`}
              className="mt-8 inline-block font-mono text-sm sm:text-base text-muted-foreground hover:text-primary transition-colors duration-300 border-b border-transparent hover:border-primary/50 pb-0.5"
            >
              {emailAddress}
            </a>
          )}
        </motion.div>

        {/* Social icons */}
        <motion.div
          variants={socialContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="flex flex-wrap justify-center gap-3 mb-16 sm:mb-20"
        >
          {data.socialLinks.map((link, i) => (
            <motion.a
              key={link.id || i}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              variants={socialItem}
              whileHover={{ scale: 1.08, y: -3 }}
              whileTap={{ scale: 0.95 }}
              className="group relative flex items-center justify-center w-12 h-12 rounded-full border border-border bg-card hover:border-primary/40 hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all duration-300"
              aria-label={link.name}
            >
              <span className="relative z-10">{link.icon || getIcon(link.id || link.name)}</span>
              {/* Tooltip */}
              <span className="absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-primary text-primary-foreground text-[9px] font-mono uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                {link.name}
              </span>
              {/* Gold ring glow */}
              <span
                className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                style={{ boxShadow: "0 0 20px hsl(var(--primary) / 0.2)" }}
              />
            </motion.a>
          ))}
        </motion.div>

        {/* Bottom bar */}
        <div
          className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-6"
          style={{ borderTop: "1px solid hsl(var(--primary) / 0.08)" }}
        >
          <div className="flex flex-col items-center sm:items-start gap-1">
            <div className="flex items-center gap-3">
              <span className="font-display text-sm font-bold text-foreground">
                {data.personalInfo.name.split(" ")[0]}<span className="text-primary">.</span>
              </span>
              <span className="tnum text-[10px] font-mono text-muted-foreground/50">
                &copy; {new Date().getFullYear()} · All rights reserved.
              </span>
            </div>
            <p className="text-[10px] leading-relaxed text-muted-foreground/50">
              Privacy-friendly: no tracking cookies.
            </p>
          </div>

          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group btn-ghost px-4 py-2 text-[11px] font-mono text-muted-foreground hover:text-primary flex items-center gap-2"
          >
            <span>Back to top</span>
            <ChevronUp size={13} strokeWidth={1.5} className="group-hover:-translate-y-0.5 transition-transform duration-300" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default memo(Footer);
