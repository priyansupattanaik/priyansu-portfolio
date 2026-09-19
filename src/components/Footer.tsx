import { memo, useState, FormEvent } from "react";
import { motion, type Variants } from "framer-motion";
import {
  Github, Linkedin, Mail, Twitter, Instagram, Youtube,
  Facebook, Globe, Gitlab, ExternalLink, Link as LinkIcon, ChevronUp,
  Copy, Check, Send, Loader2, AlertCircle, Sparkles,
} from "lucide-react";
import { toast } from "sonner";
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
  const [copied, setCopied] = useState(false);

  // Form states
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!data) return null;

  const emailLink = data.socialLinks.find(
    (l) => l.id === "email" || l.url?.startsWith("mailto:")
  )?.url;
  const emailAddress = (emailLink?.replace("mailto:", "") || data.personalInfo.email || "").trim();

  const handleCopyEmail = async () => {
    if (!emailAddress) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(emailAddress);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = emailAddress;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        const success = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!success) throw new Error("execCommand failed");
      }
      setCopied(true);
      toast.success("Email copied to clipboard!", {
        description: emailAddress,
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy email to clipboard");
    }
  };

  const handleInputChange = (field: "name" | "email" | "message", value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName || trimmedName.length < 2) {
      newErrors.name = "Name must be at least 2 characters.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!trimmedMessage || trimmedMessage.length < 10) {
      newErrors.message = "Message must be at least 10 characters.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate prompt asynchronous dispatch
      await new Promise((resolve) => setTimeout(resolve, 750));

      toast.success("Message dispatched successfully!", {
        description: `Thank you, ${trimmedName}! Priyansu will review your message and reach back at ${trimmedEmail} shortly.`,
      });

      setFormData({ name: "", email: "", message: "" });
      setErrors({});
    } catch {
      toast.error("Failed to transmit message. Please try again or email directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
          data-scroll-target
          initial={{ opacity: 0, y: 32, filter: "blur(10px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, ease: EASE }}
          className="text-center mb-10 sm:mb-12"
        >
          <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-primary mb-5 flex items-center justify-center gap-1.5">
            <Sparkles size={12} />
            <span>Let&apos;s connect</span>
          </p>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[0.88] tracking-[-0.04em] text-foreground text-glow">
            Let&apos;s build something<br />
            <span className="text-primary">extraordinary.</span>
          </h2>
          {emailAddress && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={`mailto:${emailAddress}`}
                className="font-mono text-sm sm:text-base text-muted-foreground hover:text-primary transition-colors duration-300 border-b border-transparent hover:border-primary/50 pb-0.5"
              >
                {emailAddress}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-muted-foreground hover:text-primary transition-all duration-200"
                aria-label="Copy email address"
              >
                {copied ? (
                  <Check size={13} className="text-emerald-400" />
                ) : (
                  <Copy size={13} />
                )}
                <span>{copied ? "Copied" : "Copy Email"}</span>
              </button>
            </div>
          )}
        </motion.div>

        {/* Double-Bezel Interactive Contact Form */}
        <motion.div
          initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="w-full max-w-xl mx-auto mb-14 sm:mb-16"
        >
          {/* Outer Shell */}
          <div className="rounded-[2rem] p-1.5 sm:p-2 bg-gradient-to-b from-primary/20 via-white/5 to-transparent border border-primary/20 shadow-2xl shadow-black/50">
            {/* Inner Core */}
            <div className="rounded-[calc(2rem-0.375rem)] bg-card/90 backdrop-blur-2xl p-6 sm:p-8 border border-border/70">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-primary border border-primary/25">
                    <Send size={13} />
                  </span>
                  <h3 className="font-display font-bold text-base sm:text-lg text-foreground">
                    Transmit Direct Message
                  </h3>
                </div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-primary px-2.5 py-1 rounded-full bg-primary/10 border border-primary/25">
                  Direct Line
                </span>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
                {/* Name field */}
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                    Your Name <span className="text-primary">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="e.g. Alex Mercer"
                    disabled={isSubmitting}
                    className={`w-full px-4 py-2.5 text-xs font-mono rounded-xl bg-white/5 border text-foreground placeholder:text-muted-foreground/50 focus:outline-none transition-colors ${
                      errors.name ? "border-destructive/80 focus:border-destructive" : "border-border focus:border-primary/60"
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-[11px] font-mono text-destructive flex items-center gap-1">
                      <AlertCircle size={11} />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                {/* Email field */}
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                    Email Address <span className="text-primary">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="e.g. alex@enterprise.com"
                    disabled={isSubmitting}
                    className={`w-full px-4 py-2.5 text-xs font-mono rounded-xl bg-white/5 border text-foreground placeholder:text-muted-foreground/50 focus:outline-none transition-colors ${
                      errors.email ? "border-destructive/80 focus:border-destructive" : "border-border focus:border-primary/60"
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-[11px] font-mono text-destructive flex items-center gap-1">
                      <AlertCircle size={11} />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                {/* Message field */}
                <div>
                  <label htmlFor="contact-message" className="block text-xs font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                    Message <span className="text-primary">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => handleInputChange("message", e.target.value)}
                    placeholder="Let's discuss an AI engineering opportunity, project architecture, or collaboration..."
                    disabled={isSubmitting}
                    className={`w-full px-4 py-2.5 text-xs font-mono rounded-xl bg-white/5 border text-foreground placeholder:text-muted-foreground/50 focus:outline-none transition-colors resize-none ${
                      errors.message ? "border-destructive/80 focus:border-destructive" : "border-border focus:border-primary/60"
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1 text-[11px] font-mono text-destructive flex items-center gap-1">
                      <AlertCircle size={11} />
                      <span>{errors.message}</span>
                    </p>
                  )}
                </div>

                {/* Nested Island Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group w-full btn-primary py-3 px-6 rounded-full text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Transmitting Dispatch...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-foreground/20 text-primary-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5">
                          <Send size={12} />
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </motion.div>

        {/* Social icons */}
        <motion.div
          variants={socialContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="flex flex-wrap justify-center gap-3 mb-16 sm:mb-20"
        >
          {data.socialLinks.map((link, i) => {
            const isMailto = link.url?.startsWith("mailto:");
            return (
              <motion.a
                key={link.id || i}
                href={link.url}
                target={isMailto ? undefined : "_blank"}
                rel={isMailto ? undefined : "noopener noreferrer"}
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
            );
          })}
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
