import { memo, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { Copy, Check, MapPin } from "lucide-react";
import { toast } from "sonner";
import { usePortfolio } from "../hooks/usePortfolio";
import { ToranaArchMotif, MandalaMotif } from "./IndiaMotifs";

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
        viewport={{ once: true, margin: "-60px" }}
      >
        {/* Section header */}
        <motion.div variants={fadeUp} className="mb-12 sm:mb-16">
          <span className="section-eyebrow">
            <ToranaArchMotif size={14} className="w-3.5 h-3.5 text-saffron-600" />
            <span>Perspective &amp; Roots</span>
          </span>
          <h2 className="section-title">Rooted in India, Built for Global Reliability.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Editorial Two-Column: Editorial Narrative + India Photography / Motif Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Editorial Content (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <motion.p
              variants={fadeUp}
              className="font-display text-2xl sm:text-3xl text-[#1F1F1F] font-normal leading-snug tracking-tight"
            >
              Building software that withstands real constraints: fluctuating connectivity, high concurrency, and varied user needs.
            </motion.p>

            <motion.p
              variants={fadeUp}
              className="text-base sm:text-lg leading-relaxed text-[#4A4A4A] font-normal"
            >
              I am a Full Stack Developer &amp; Systems Engineer completing advanced computing studies at <strong className="text-[#1F1F1F] font-semibold">CDAC Mumbai</strong> after graduating in Electronics &amp; Telecommunication in Odisha. My approach blends systematic backend engineering (FastAPI, PostgreSQL, microservices) with clean, accessible interfaces.
            </motion.p>

            <motion.p
              variants={fadeUp}
              className="text-base sm:text-lg leading-relaxed text-[#4A4A4A] font-normal"
            >
              Having engineered production features during my tenure at Indoplus — including attendance pipelines, HRMS dashboards, and recruitment engines deployed on AWS — I understand the rigor needed to move code from architecture diagrams to dependable production services.
            </motion.p>

            {/* Quiet info card with soft India warmth */}
            <motion.div
              variants={fadeUp}
              className="p-6 rounded-2xl bg-[#F5F5F5] border border-stone-200/80 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-mono font-medium uppercase tracking-wider text-saffron-700">
                <MapPin size={14} className="text-saffron-600" />
                <span>Base of Operations &amp; Reach</span>
              </div>
              <p className="text-sm leading-relaxed text-[#4A4A4A]">
                Based between Bhubaneswar (Odisha) &amp; Mumbai (Maharashtra), open to full-time engineering roles, distributed systems challenges, and full-stack architecture opportunities worldwide.
              </p>
            </motion.div>

            {/* Quick credentials attribution & direct copy email */}
            <motion.div
              variants={fadeUp}
              className="pt-2 flex flex-wrap items-center gap-3 text-xs font-mono text-[#767676]"
            >
              <span className="text-[#1F1F1F] font-medium">{data.personalInfo.name}</span>
              <span>·</span>
              <a
                href="https://github.com/priyansupattanaik"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-saffron-600 transition-colors"
              >
                GitHub
              </a>
              <span>·</span>
              <a
                href="https://linkedin.com/in/priyansupattanaik"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-saffron-600 transition-colors"
              >
                LinkedIn
              </a>
              <span>·</span>
              <a
                href="https://medium.com/@priyansupattanaik"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-saffron-600 transition-colors"
              >
                Medium
              </a>
              <span>·</span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1 hover:text-saffron-600 transition-colors cursor-pointer"
                aria-label="Copy email to clipboard"
              >
                {copied ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                <span>{copied ? "Copied" : "Copy email"}</span>
              </button>
            </motion.div>
          </div>

          {/* Right: Dual Editorial Frame (Portrait + Odisha Heritage Anchor) (5 cols) */}
          <motion.div variants={fadeUp} className="lg:col-span-5 space-y-5">
            {/* Priyansu Portrait with Warm Minimalist Framing */}
            <div className="relative rounded-2xl overflow-hidden border border-stone-200 bg-white shadow-sm aspect-[4/4.5] group">
              <img
                src={data.personalInfo.profileImage || "/profile-image/me.JPG"}
                alt={data.personalInfo.name}
                width={480}
                height={540}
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
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-102"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 text-white">
                <p className="font-display text-base font-normal">{data.personalInfo.name}</p>
                <p className="text-xs font-mono text-stone-200">{data.personalInfo.title} · CDAC Mumbai</p>
              </div>
            </div>

            {/* Small Architectural Anchor Frame with Mandala */}
            <div className="rounded-2xl border border-stone-200/90 bg-[#F5F5F5] p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white border border-stone-200 flex items-center justify-center shrink-0 text-saffron-600">
                <MandalaMotif size={28} className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-mono font-medium uppercase tracking-wider text-saffron-700">
                  Engineering Philosophy
                </p>
                <p className="text-xs text-[#4A4A4A] mt-0.5 leading-relaxed">
                  Clean interfaces, explicit contracts, and calm reliability over superficial trends.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default memo(About);
