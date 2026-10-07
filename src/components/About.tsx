import { memo, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { usePortfolio } from "../hooks/usePortfolio";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0, duration: 0.5 } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const About = () => {
  const { data } = usePortfolio();
  const [copied, setCopied] = useState(false);
  if (!data) return null;

  const handleCopyEmail = async () => {
    const email = data.personalInfo.email;
    if (!email) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = email;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      toast.success("Email copied to clipboard", { description: email });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy email");
    }
  };

  return (
    <section id="about" className="section-pad">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        {/* Section header */}
        <motion.div variants={fadeUp} className="mb-14 sm:mb-16">
          <span className="section-eyebrow">Overview</span>
          <h2 className="section-title">Engineering Reliable Systems with Intention.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Apple 2-Column Split: Editorial Typography + Precision Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 lg:gap-16 items-start">
          {/* Left: Apple Editorial Paragraphs + Highlights */}
          <div className="space-y-8">
            <motion.p
              variants={fadeUp}
              className="text-[clamp(1.125rem,2vw,1.375rem)] leading-[1.5] text-[#F5F5F7] font-normal tracking-tight"
            >
              Priyansu is a Full Stack Developer & Systems Engineer focused on production web applications, distributed architectures, developer tooling, and clean UI engineering. He cares about reliable systems, clean APIs, and interfaces that stay out of the way.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="p-6 rounded-[24px] bg-[#0A0A0B] border border-white/[0.08] space-y-3"
            >
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#0A84FF]">
                Availability & Location
              </span>
              <p className="text-sm leading-relaxed text-[#A1A1A6]">
                Based in Bhubaneswar & Mumbai, India. Available for Full Stack Development roles, systems engineering, and web architecture.
              </p>
            </motion.div>

            {/* Quick credentials attribution & direct copy email */}
            <motion.div variants={fadeUp} className="pt-2 flex flex-wrap items-center gap-3 text-xs font-mono text-[#6E6E73]">
              <span className="text-[#F5F5F7] font-medium">{data.personalInfo.name}</span>
              <span>·</span>
              <span className="text-[#A1A1A6]">Full Stack Developer</span>
              <span>·</span>
              <a
                href="https://github.com/priyansupattanaik"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#A1A1A6] hover:text-[#0A84FF] transition-colors"
              >
                GitHub
              </a>
              <span>·</span>
              <a
                href="https://linkedin.com/in/priyansupattanaik"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#A1A1A6] hover:text-[#0A84FF] transition-colors"
              >
                LinkedIn
              </a>
              <span>·</span>
              <a
                href="https://medium.com/@priyansupattanaik"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#A1A1A6] hover:text-[#0A84FF] transition-colors"
              >
                Medium
              </a>
              <span>·</span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1 text-[#A1A1A6] hover:text-[#0A84FF] transition-colors cursor-pointer"
                aria-label="Copy email to clipboard"
              >
                {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                <span>{copied ? "Copied" : "Copy email"}</span>
              </button>
            </motion.div>
          </div>

          {/* Right: Apple squircle portrait frame */}
          <motion.div variants={fadeUp} className="mx-auto w-full max-w-sm lg:max-w-none">
            <div className="relative rounded-[28px] overflow-hidden border border-white/[0.08] bg-[#0A0A0B] aspect-[4/5] shadow-2xl">
              <img
                src={data.personalInfo.profileImage || "/profile-image/me.JPG"}
                alt={data.personalInfo.name}
                width={420}
                height={525}
                decoding="async"
                loading="eager"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallback) {
                    img.dataset.fallback = "1";
                    img.src = "/profile-image/me.JPG";
                  } else if (img.dataset.fallback === "1") {
                    img.dataset.fallback = "2";
                    img.src = "/profile-image/me.png";
                  }
                }}
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
              {/* Subtle glass gradient vignette */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-6 pt-16">
                <p className="font-display text-base font-semibold text-[#F5F5F7]">{data.personalInfo.name}</p>
                <p className="mt-0.5 text-xs font-mono text-[#A1A1A6]">{data.personalInfo.title}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default memo(About);
