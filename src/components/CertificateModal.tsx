import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Copy,
  Check,
  Lock,
  Calendar,
  Building2,
  Award,
} from "lucide-react";
import { ThreeDPaper, type CertificateData } from "@designcodeio/threeui";
import { toast } from "sonner";
import type { Certification } from "../data/data";

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  certificates: Certification[];
  initialCertificateId?: string;
  recipientName?: string;
}

export const CertificateModal = ({
  isOpen,
  onClose,
  certificates,
  initialCertificateId,
  recipientName = "Priyansu Pattanaik",
}: CertificateModalProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>("all");

  // Synchronize index when initialCertificateId changes or modal opens
  useEffect(() => {
    if (initialCertificateId && certificates.length > 0) {
      const idx = certificates.findIndex((c) => c.id === initialCertificateId);
      if (idx !== -1) {
        setCurrentIndex(idx);
      }
    }
  }, [initialCertificateId, certificates, isOpen]);

  const modalContainerRef = useRef<HTMLDivElement>(null);

  // Lock body scroll and ensure modal container scrolls to top when modal is open
  useEffect(() => {
    if (!isOpen) return;
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = "hidden";
    if (modalContainerRef.current) {
      modalContainerRef.current.scrollTop = 0;
    }
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, [isOpen]);

  const currentCert = certificates[currentIndex] || certificates[0];

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + certificates.length) % certificates.length);
  }, [certificates.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % certificates.length);
  }, [certificates.length]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handlePrev, handleNext, onClose]);

  const certData: CertificateData = useMemo(() => {
    if (!currentCert) {
      return {
        title: "Certificate of Completion",
        issuer: "Accredited Institution",
        recipient: recipientName,
      };
    }
    // Determine short category/watermark keyword
    const titleLower = currentCert.title.toLowerCase();
    let watermark = "AI & ML";
    if (titleLower.includes("precat")) watermark = "PRECAT";
    else if (titleLower.includes("full-stack") || titleLower.includes("web")) watermark = "FULL STACK";
    else if (titleLower.includes("cloud") || titleLower.includes("aws")) watermark = "CLOUD AI";
    else if (titleLower.includes("internship")) watermark = "INTERNSHIP";
    else if (titleLower.includes("python")) watermark = "PYTHON";
    else if (titleLower.includes("prompt")) watermark = "GEN AI";

    // Extract actual credential ID if available in verificationUrl, or use cert.id
    let credentialId = currentCert.id ? `REF · ${currentCert.id.toUpperCase()}` : "VERIFIED CREDENTIAL";
    if (currentCert.verificationUrl) {
      const match = currentCert.verificationUrl.match(/verify\/([A-Za-z0-9]+)/);
      if (match && match[1]) {
        credentialId = `ID: ${match[1]}`;
      } else if (currentCert.verificationUrl.includes("linkedin")) {
        const liMatch = currentCert.verificationUrl.match(/certificates\/([a-f0-9]{8})/);
        if (liMatch && liMatch[1]) {
          credentialId = `LI-${liMatch[1].toUpperCase()}`;
        }
      }
    }

    return {
      id: currentCert.id,
      title: currentCert.title,
      issuer: currentCert.issuer,
      recipient: recipientName,
      date: currentCert.date,
      verificationUrl: currentCert.verificationUrl,
      credentialId,
      watermark,
    };
  }, [currentCert, recipientName]);

  const handleCopy = () => {
    if (!currentCert) return;
    const text = `${currentCert.title} - Issued by ${currentCert.issuer} (${currentCert.date})${
      currentCert.verificationUrl ? ` · Verify: ${currentCert.verificationUrl}` : ""
    }`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Credential details copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const isVerifiable = !!currentCert?.verificationUrl;

  // Filtered list for thumbnail drawer
  const filteredCerts = useMemo(() => {
    if (selectedFilter === "all") return certificates;
    if (selectedFilter === "verified") return certificates.filter((c) => !!c.verificationUrl);
    if (selectedFilter === "ai")
      return certificates.filter((c) => {
        const t = c.title.toLowerCase();
        return t.includes("ai") || t.includes("generative") || t.includes("prompt") || t.includes("python");
      });
    if (selectedFilter === "web")
      return certificates.filter((c) => {
        const t = c.title.toLowerCase();
        return t.includes("web") || t.includes("full-stack") || t.includes("full stack");
      });
    return certificates;
  }, [certificates, selectedFilter]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && currentCert && (
        <motion.div
          ref={modalContainerRef}
          className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
        >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ type: "spring", bounce: 0.05, duration: 0.35 }}
          className="relative w-full max-w-5xl rounded-2xl border border-border/80 bg-card/95 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] z-10"
        >
          {/* Top Control Bar */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-border bg-muted/40">
            {/* Left: Indicator & Index */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80 animate-pulse" />
                <span className="font-mono text-xs font-semibold text-primary uppercase tracking-wider">
                  3D Paper Certificate
                </span>
              </div>
              <span className="text-border" aria-hidden="true">|</span>
              <span className="font-mono text-xs text-muted-foreground">
                <span className="text-foreground font-bold">{currentIndex + 1}</span> of {certificates.length}
              </span>
            </div>

            {/* Right: Actions & Close */}
            <div className="flex items-center gap-2">
              {isVerifiable && (
                <a
                  href={currentCert.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                >
                  <ShieldCheck size={14} />
                  <span>Verify Online</span>
                  <ArrowUpRight size={12} />
                </a>
              )}
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
                title="Copy Credential Details"
                aria-label="Copy credential info"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                <span className="hidden md:inline">{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
                aria-label="Close certificate modal"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Main 3D Certificate Viewer Area */}
          <div className="relative flex-1 bg-[#08080a] min-h-[380px] sm:min-h-[460px] md:min-h-[520px] overflow-hidden flex items-center justify-center">
            {/* 3D Paper Canvas Component */}
            <div className="absolute inset-0 w-full h-full">
              <ThreeDPaper variant="certificate" certificateData={certData} />
            </div>

            {/* Previous Arrow Button */}
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white/90 backdrop-blur-md hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200 shadow-xl"
              aria-label="Previous certificate"
              title="Previous (Left Arrow)"
            >
              <ChevronLeft size={22} />
            </button>

            {/* Next Arrow Button */}
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white/90 backdrop-blur-md hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200 shadow-xl"
              aria-label="Next certificate"
              title="Next (Right Arrow)"
            >
              <ChevronRight size={22} />
            </button>

            {/* Hint overlay at bottom of stage */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none hidden sm:flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-4 py-1 text-[11px] font-mono text-white/70 backdrop-blur-md">
              <Sparkles size={12} className="text-primary animate-pulse" />
              <span>Drag to turn 360° · Hover to light · Use ← / → keys</span>
            </div>
          </div>

          {/* Certificate Detail Panel */}
          <div className="p-4 sm:p-5 border-t border-border bg-card/90">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-mono text-primary uppercase">
                    <Award size={11} />
                    Verified Credential
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground font-mono">
                    <Building2 size={12} />
                    {currentCert.issuer}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground font-mono">
                    <Calendar size={12} />
                    {currentCert.date}
                  </span>
                </div>
                <h3 id="cert-modal-title" className="font-display text-base sm:text-lg font-bold text-foreground leading-snug">
                  {currentCert.title}
                </h3>
              </div>

              {/* Mobile verify button */}
              {isVerifiable && (
                <a
                  href={currentCert.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sm:hidden inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-400"
                >
                  <ShieldCheck size={14} />
                  <span>Verify Credential Online</span>
                  <ArrowUpRight size={12} />
                </a>
              )}
            </div>

            {/* Quick Strip / Thumbnails to navigate end to end */}
            <div className="mt-4 pt-3 border-t border-border/60">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                  Browse All Credentials ({certificates.length})
                </span>
                <div className="flex items-center gap-1.5 text-[10px] font-mono">
                  {(["all", "verified", "ai", "web"] as const).map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setSelectedFilter(filter)}
                      className={`px-2 py-0.5 rounded transition-colors ${
                        selectedFilter === filter
                          ? "bg-primary text-primary-foreground font-bold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {filter.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scrollable pill strip */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {filteredCerts.map((cert) => {
                  const actualIdx = certificates.findIndex((c) => c.id === cert.id);
                  const isSelected = actualIdx === currentIndex;
                  return (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => actualIdx !== -1 && setCurrentIndex(actualIdx)}
                      className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-all duration-200 border text-left ${
                        isSelected
                          ? "bg-primary/15 border-primary text-primary font-semibold shadow-sm"
                          : "border-border bg-muted/40 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      }`}
                    >
                      <span className="text-[10px] font-bold opacity-60">#{actualIdx + 1}</span>
                      <span className="truncate max-w-[140px] sm:max-w-[180px]">{cert.title}</span>
                      {cert.verificationUrl ? (
                        <ShieldCheck size={11} className="text-emerald-400 flex-shrink-0" />
                      ) : (
                        <Lock size={10} className="opacity-40 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
  document.body
);
};

export default CertificateModal;
