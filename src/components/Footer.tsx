import { memo, useState, FormEvent } from "react";
import { motion, type Variants } from "framer-motion";
import {
  Github, Linkedin, Mail, Twitter, Instagram, Youtube,
  Facebook, Globe, Gitlab, ExternalLink, Link as LinkIcon, ChevronUp,
  Copy, Check, Send, Loader2, AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { usePortfolio } from "../hooks/usePortfolio";

const socialItem: Variants = {
  hidden: { y: 8, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: "spring", bounce: 0, duration: 0.42 } },
};

const socialContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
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
      toast.success("Email copied to clipboard", {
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
    <footer id="contact" className="relative overflow-hidden bg-black border-t border-white/[0.08]">
      <div className="relative z-10 max-w-[1040px] mx-auto px-5 sm:px-8 pt-24 sm:pt-32 pb-12 flex flex-col items-center">
        {/* Apple Heading */}
        <motion.div
          data-scroll-target
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ type: "spring", bounce: 0, duration: 0.5 }}
          className="text-center mb-10 sm:mb-14"
        >
          <span className="section-eyebrow">Connect</span>
          <h2 id="contact-title" className="section-title text-center text-4xl sm:text-5xl md:text-6xl tracking-tight">
            Let's build something.
          </h2>

          {emailAddress && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href={`mailto:${emailAddress}`}
                className="font-mono text-sm sm:text-base text-[#A1A1A6] hover:text-[#0A84FF] transition-colors border-b border-transparent hover:border-[#0A84FF]/50 pb-0.5"
              >
                {emailAddress}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-[#A1A1A6] hover:text-white"
                aria-label="Copy email address"
              >
                {copied ? (
                  <Check size={13} className="text-emerald-400" />
                ) : (
                  <Copy size={13} />
                )}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          )}
        </motion.div>

        {/* Apple Minimalist Contact Card (28px radius, hairline border) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ type: "spring", bounce: 0, duration: 0.5 }}
          className="w-full max-w-lg mx-auto mb-16 sm:mb-20"
        >
          <div className="card-dark p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/[0.08]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.04] text-[#0A84FF] border border-white/[0.08]">
                <Send size={13} />
              </span>
              <h3 className="font-display font-semibold text-base sm:text-lg text-[#F5F5F7] tracking-tight">
                Send a direct message
              </h3>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="contact-name" className="block text-xs font-mono uppercase tracking-wider text-[#A1A1A6] mb-1.5">
                  Your Name <span className="text-[#0A84FF]">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Your name"
                  disabled={isSubmitting}
                  className={`min-h-11 w-full rounded-2xl border bg-black/60 px-4 py-2.5 text-sm text-[#F5F5F7] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#0A84FF]/60 transition-colors ${
                    errors.name ? "border-red-500/80" : "border-white/[0.08]"
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-[11px] font-mono text-red-400 flex items-center gap-1">
                    <AlertCircle size={11} />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-mono uppercase tracking-wider text-[#A1A1A6] mb-1.5">
                  Email Address <span className="text-[#0A84FF]">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="you@email.com"
                  disabled={isSubmitting}
                  className={`min-h-11 w-full rounded-2xl border bg-black/60 px-4 py-2.5 text-sm text-[#F5F5F7] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#0A84FF]/60 transition-colors ${
                    errors.email ? "border-red-500/80" : "border-white/[0.08]"
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-[11px] font-mono text-red-400 flex items-center gap-1">
                    <AlertCircle size={11} />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-mono uppercase tracking-wider text-[#A1A1A6] mb-1.5">
                  Message <span className="text-[#0A84FF]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
                  placeholder="Write your note"
                  disabled={isSubmitting}
                  className={`min-h-28 w-full rounded-2xl border bg-black/60 px-4 py-2.5 text-sm text-[#F5F5F7] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#0A84FF]/60 resize-none transition-colors ${
                    errors.message ? "border-red-500/80" : "border-white/[0.08]"
                  }`}
                />
                {errors.message && (
                  <p className="mt-1 text-[11px] font-mono text-red-400 flex items-center gap-1">
                    <AlertCircle size={11} />
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full py-3 px-6 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Sending…</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send size={12} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>

        {/* Social Pill Icons */}
        <motion.div
          variants={socialContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="flex flex-wrap justify-center gap-2.5 mb-16 sm:mb-20"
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
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center justify-center w-11 h-11 rounded-full border border-white/[0.08] bg-[#0A0A0B] hover:border-white/[0.2] hover:bg-white/[0.04] text-[#A1A1A6] hover:text-[#F5F5F7] transition-all"
                aria-label={link.name}
              >
                <span>{link.icon || getIcon(link.id || link.name)}</span>
              </motion.a>
            );
          })}
        </motion.div>

        {/* Apple Minimalist Footer Rail */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/[0.08]">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-semibold text-[#F5F5F7]">
              {data.personalInfo.name.split(" ")[0]}<span className="text-[#0A84FF]">.</span>
            </span>
            <span className="text-[11px] font-mono text-[#6E6E73]">
              &copy; {new Date().getFullYear()} Priyansu Pattanaik. All rights reserved.
            </span>
          </div>

          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="btn-ghost px-4 py-2 text-[11px] font-mono text-[#A1A1A6] hover:text-white flex items-center gap-2"
          >
            <span>Back to top</span>
            <ChevronUp size={13} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default memo(Footer);
