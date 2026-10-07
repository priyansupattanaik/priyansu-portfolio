import { memo, useState, useEffect } from "react";
import { Copy, Check, ArrowUpRight } from "lucide-react";
import data from "../data/data.tsx";

const Footer = () => {
  const [copied, setCopied] = useState(false);
  const emailAddress = data.personalInfo.email;

  // Parallax translation for text mask background (-20px to +20px drift) based on footer element in view
  const [bgOffsetY, setBgOffsetY] = useState(0);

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
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced) return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const footerEl = document.getElementById("contact");
          if (footerEl) {
            const rect = footerEl.getBoundingClientRect();
            // rect.top ranges roughly from window.innerHeight to 0 as user scrolls past
            const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
            // clamp between 0 and 1, mapping to -20px to +20px drift
            const clamped = Math.max(0, Math.min(1, progress));
            setBgOffsetY(Math.round((clamped - 0.5) * 40));
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <footer id="contact" className="w-full pt-10 pb-16">
      <h2 className="font-display text-[28px] sm:text-[32px] text-[#1C1C1C] font-normal tracking-tight mb-6">
        Contact
      </h2>

      {/* Large clickable email + copy button */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <a
          href={`mailto:${emailAddress}`}
          className="font-display text-2xl sm:text-3xl md:text-4xl text-[#1C1C1C] hover:text-[#D96A32] transition-colors"
        >
          {emailAddress}
        </a>
        <button
          type="button"
          onClick={handleCopyEmail}
          className="p-2 rounded-full border border-[#E7E7E5] hover:border-[#1C1C1C] text-[#6B6B6B] hover:text-[#1C1C1C] transition-colors cursor-pointer"
          aria-label="Copy email address"
          title="Copy email"
        >
          {copied ? <Check size={16} className="text-[#D96A32]" /> : <Copy size={16} />}
        </button>
      </div>

      {/* GitHub, LinkedIn, Resume as text links */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#1C1C1C] mb-20 sm:mb-28">
        <a
          href="https://github.com/priyansupattanaik"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-[#D96A32] transition-colors link-underline"
        >
          <span>GitHub</span>
          <ArrowUpRight size={12} className="text-[#6B6B6B]" />
        </a>
        <span className="text-[#E7E7E5]">·</span>
        <a
          href="https://linkedin.com/in/priyansupattanaik"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-[#D96A32] transition-colors link-underline"
        >
          <span>LinkedIn</span>
          <ArrowUpRight size={12} className="text-[#6B6B6B]" />
        </a>
        <span className="text-[#E7E7E5]">·</span>
        <a
          href="/resume/Priyansu.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-[#D96A32] transition-colors link-underline"
        >
          <span>Resume</span>
          <ArrowUpRight size={12} className="text-[#6B6B6B]" />
        </a>
      </div>

      {/* The ONE bold image moment: "PRIYANSU" edge-to-edge masked with landscape photo */}
      <div className="w-full overflow-hidden select-none my-8">
        {/* Landscape photo credit: Sylwia Bartyzel on Unsplash (Tea gardens in Munnar, India) */}
        <div
          className="font-display font-normal text-[clamp(4rem,18vw,16rem)] leading-[0.88] tracking-[-0.04em] text-center uppercase"
          style={{
            backgroundImage: "url('/images/landscape.webp')",
            backgroundSize: "cover",
            backgroundPosition: `center ${50 + bgOffsetY}%`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextFillColor: "transparent",
            textRendering: "geometricPrecision",
          }}
          aria-label="PRIYANSU"
        >
          PRIYANSU
        </div>
      </div>

      {/* Small copyright & landscape photo attribution */}
      <div className="pt-6 border-t border-[#E7E7E5] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-[#6B6B6B]">
        <div>
          &copy; {new Date().getFullYear()} Priyansu Pattanaik
        </div>
        <div className="text-[11px] text-[#9E9E9E]">
          Munnar tea fields photo by Sylwia Bartyzel
        </div>
      </div>
    </footer>
  );
};

export default memo(Footer);
