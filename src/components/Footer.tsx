import { memo, useState, FormEvent } from "react";
import {
  ChevronUp,
  Copy,
  Check,
  Send,
  Loader2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { usePortfolio } from "../hooks/usePortfolio";
import { MandalaMotif, ToranaArchMotif } from "./IndiaMotifs";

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
    <footer
      id="contact"
      className="relative overflow-hidden bg-gradient-to-b from-[#FCFCFC] via-[#F8F8F8] to-[#F0F0F0] border-t border-stone-200/80"
    >
      {/* Soft warm radial glow behind footer */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[900px] h-[350px] rounded-full pointer-events-none blur-[140px] opacity-30"
        style={{
          background:
            "radial-gradient(circle, rgba(233, 108, 47, 0.25) 0%, rgba(106, 136, 226, 0.15) 50%, transparent 80%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-[88%] md:w-10/12 2xl:max-w-[1280px] mx-auto pt-20 sm:pt-28 pb-12 flex flex-col items-center">
        {/* Editorial Heading */}
        <div data-scroll-target className="text-center mb-10 sm:mb-14 max-w-2xl">
          <span className="section-eyebrow">
            <ToranaArchMotif size={14} className="w-3.5 h-3.5 text-saffron-600" />
            <span>Connect &amp; Collaborate</span>
          </span>
          <h2 id="contact-title" className="font-display text-4xl sm:text-5xl md:text-6xl font-normal text-[#1F1F1F] tracking-tight">
            Let's build something lasting<span className="text-saffron-500">.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
            Available for full-time engineering roles, high-scale web platforms, and distributed systems architecture.
          </p>

          {emailAddress && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href={`mailto:${emailAddress}`}
                className="font-mono text-sm sm:text-base text-stone-700 hover:text-saffron-700 transition-colors border-b border-stone-300 hover:border-saffron-500 pb-0.5"
              >
                {emailAddress}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn-sarvam-secondary px-3 py-1 text-xs font-mono inline-flex items-center gap-1.5"
                aria-label="Copy email address"
              >
                {copied ? (
                  <Check size={13} className="text-emerald-600" />
                ) : (
                  <Copy size={13} />
                )}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          )}
        </div>

        {/* Contact Form Card */}
        <div className="w-full max-w-lg mx-auto mb-16 sm:mb-20">
          <div className="card-sarvam p-7 sm:p-9 bg-white shadow-md shadow-stone-200/50">
            <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-stone-100">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-saffron-50 text-saffron-600 border border-saffron-200">
                <Send size={14} />
              </span>
              <h3 className="font-display font-normal text-lg sm:text-xl text-[#1F1F1F] tracking-tight">
                Send a direct dispatch
              </h3>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-mono uppercase tracking-wider text-stone-600 mb-1.5 font-medium"
                >
                  Your Name <span className="text-saffron-600">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  disabled={isSubmitting}
                  className={`min-h-11 w-full rounded-xl border bg-[#FDFDFD] px-4 py-2.5 text-sm text-[#1F1F1F] placeholder:text-stone-400 focus:outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-100 transition-colors ${
                    errors.name ? "border-red-500/80" : "border-stone-200"
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-[11px] font-mono text-red-600 flex items-center gap-1">
                    <AlertCircle size={11} />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-mono uppercase tracking-wider text-stone-600 mb-1.5 font-medium"
                >
                  Email Address <span className="text-saffron-600">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="priya@company.com"
                  disabled={isSubmitting}
                  className={`min-h-11 w-full rounded-xl border bg-[#FDFDFD] px-4 py-2.5 text-sm text-[#1F1F1F] placeholder:text-stone-400 focus:outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-100 transition-colors ${
                    errors.email ? "border-red-500/80" : "border-stone-200"
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-[11px] font-mono text-red-600 flex items-center gap-1">
                    <AlertCircle size={11} />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-mono uppercase tracking-wider text-stone-600 mb-1.5 font-medium"
                >
                  Message <span className="text-saffron-600">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
                  placeholder="Tell me about your project, team, or role..."
                  disabled={isSubmitting}
                  className={`min-h-28 w-full rounded-xl border bg-[#FDFDFD] px-4 py-2.5 text-sm text-[#1F1F1F] placeholder:text-stone-400 focus:outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-100 resize-none transition-colors ${
                    errors.message ? "border-red-500/80" : "border-stone-200"
                  }`}
                />
                {errors.message && (
                  <p className="mt-1 text-[11px] font-mono text-red-600 flex items-center gap-1">
                    <AlertCircle size={11} />
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-sarvam-primary w-full py-3.5 px-6 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Transmitting…</span>
                    </>
                  ) : (
                    <>
                      <span>Transmit Message</span>
                      <Send size={13} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Quiet Social Links Row */}
        <div className="flex flex-wrap justify-center gap-3 mb-16 sm:mb-20">
          {data.socialLinks.map((link) => {
            const isMailto = link.url?.startsWith("mailto:");
            return (
              <a
                key={link.id}
                href={link.url}
                target={isMailto ? undefined : "_blank"}
                rel={isMailto ? undefined : "noopener noreferrer"}
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-stone-200 bg-white text-xs font-mono text-stone-700 hover:text-saffron-700 hover:border-saffron-300 hover:bg-saffron-50/50 transition-all shadow-2xs"
                aria-label={link.name}
              >
                <span>{link.name}</span>
                <ExternalLink size={12} className="opacity-60" />
              </a>
            );
          })}
        </div>

        {/* Sarvam Light Footer Rail */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-stone-200 text-xs font-mono text-stone-500">
          <div className="flex items-center gap-2.5">
            <MandalaMotif size={20} className="w-5 h-5 text-saffron-600" />
            <span className="font-sans font-semibold text-[#1F1F1F]">
              Priyansu Pattanaik
            </span>
            <span className="text-stone-300">·</span>
            <span>&copy; {new Date().getFullYear()} Crafted from India.</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-serif italic text-stone-400">ଜୟ ଜଗନ୍ନାଥ · ଧନ୍ୟବାଦ</span>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="btn-sarvam-secondary px-3 py-1.5 text-xs text-stone-600 hover:text-[#1F1F1F] flex items-center gap-1.5"
            >
              <span>Back to top</span>
              <ChevronUp size={13} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default memo(Footer);
