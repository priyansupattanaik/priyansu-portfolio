import { memo, useState, useMemo } from "react";
import { motion, type Variants } from "framer-motion";
import {
  FileCheck,
  ShieldCheck,
  Lock,
  ArrowUpRight,
  Sparkles,
  Maximize2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { ThreeDPaper, type CertificateData } from "@designcodeio/threeui";
import "@designcodeio/threeui/style.css";
import CertificateModal from "./CertificateModal";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0, duration: 0.42 } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045 } },
};

const Certifications = () => {
  const { data } = usePortfolio();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeModalCertId, setActiveModalCertId] = useState<string>("");
  const [stageCertIndex, setStageCertIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState("all");

  const certifications = data?.certifications || [];
  const recipientName = data?.personalInfo?.name || "Priyansu Pattanaik";

  const stageCert = certifications[stageCertIndex] || certifications[0];

  const stageCertData: CertificateData = useMemo(() => {
    if (!stageCert) {
      return {
        title: "Certificate of Completion",
        issuer: "Accredited Provider",
        recipient: recipientName,
      };
    }
    const tLower = stageCert.title.toLowerCase();
    let watermark = "AI & ML";
    if (tLower.includes("precat")) watermark = "PRECAT";
    else if (tLower.includes("full-stack") || tLower.includes("web")) watermark = "FULL STACK";
    else if (tLower.includes("cloud") || tLower.includes("aws")) watermark = "CLOUD AI";
    else if (tLower.includes("internship")) watermark = "INTERNSHIP";
    else if (tLower.includes("python")) watermark = "PYTHON";
    else if (tLower.includes("prompt")) watermark = "GEN AI";

    // Extract actual credential ID if available in verificationUrl, or use cert.id
    let credentialId = stageCert.id ? `REF · ${stageCert.id.toUpperCase()}` : "VERIFIED CREDENTIAL";
    if (stageCert.verificationUrl) {
      const match = stageCert.verificationUrl.match(/verify\/([A-Za-z0-9]+)/);
      if (match && match[1]) {
        credentialId = `ID: ${match[1]}`;
      } else if (stageCert.verificationUrl.includes("linkedin")) {
        const liMatch = stageCert.verificationUrl.match(/certificates\/([a-f0-9]{8})/);
        if (liMatch && liMatch[1]) {
          credentialId = `LI-${liMatch[1].toUpperCase()}`;
        }
      }
    }

    return {
      id: stageCert.id,
      title: stageCert.title,
      issuer: stageCert.issuer,
      recipient: recipientName,
      date: stageCert.date,
      verificationUrl: stageCert.verificationUrl,
      credentialId,
      watermark,
    };
  }, [stageCert, recipientName]);

  const openCertInModal = (certId: string) => {
    setActiveModalCertId(certId);
    setModalOpen(true);
  };

  const handleStagePrev = () => {
    setStageCertIndex((prev) => (prev - 1 + certifications.length) % certifications.length);
  };

  const handleStageNext = () => {
    setStageCertIndex((prev) => (prev + 1) % certifications.length);
  };

  const filteredCerts = useMemo(() => {
    if (activeCategory === "all") return certifications;
    if (activeCategory === "verified") return certifications.filter((c) => !!c.verificationUrl);
    if (activeCategory === "ai")
      return certifications.filter((c) => {
        const t = c.title.toLowerCase();
        return t.includes("ai") || t.includes("generative") || t.includes("prompt") || t.includes("python");
      });
    if (activeCategory === "web")
      return certifications.filter((c) => {
        const t = c.title.toLowerCase();
        return t.includes("web") || t.includes("full-stack") || t.includes("full stack");
      });
    if (activeCategory === "internships")
      return certifications.filter((c) => c.title.toLowerCase().includes("internship"));
    return certifications;
  }, [certifications, activeCategory]);

  if (!data) return null;

  return (
    <section id="certifications" className="section-pad">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        {/* Header */}
        <motion.div variants={fadeUp} className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="section-title">Certifications</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Verified credentials rendered in real-time interactive 3D paper simulations
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-mono text-primary">
              <Sparkles size={13} className="animate-pulse text-primary" />
              <span>3D Interactive Vault ({certifications.length})</span>
            </div>
          </div>
          <div className="section-rule mt-4" />
        </motion.div>

        {/* Featured 3D Paper Certificate Stage */}
        <motion.div variants={fadeUp} className="mb-10">
          <div className="relative rounded-2xl overflow-hidden border border-border bg-card shadow-2xl">
            {/* Top Stage Bar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/40 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                <span className="ml-2 font-mono text-[11px] text-muted-foreground uppercase tracking-wider hidden sm:inline">
                  Featured 3D Credential · Drag to rotate · Hover to light
                </span>
                <span className="ml-2 font-mono text-[11px] text-primary font-semibold sm:hidden">
                  3D Paper Certificate
                </span>
              </div>

              {/* Stage Controls: Prev / Next / Fullscreen Inspection */}
              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-lg border border-border bg-card p-0.5">
                  <button
                    type="button"
                    onClick={handleStagePrev}
                    className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    aria-label="Previous featured certificate"
                    title="Previous certificate"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="font-mono text-[11px] px-2 text-muted-foreground">
                    <span className="text-foreground font-semibold">{stageCertIndex + 1}</span> / {certifications.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleStageNext}
                    className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    aria-label="Next featured certificate"
                    title="Next certificate"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => openCertInModal(stageCert.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
                  aria-label="Open full 3D certificate modal"
                >
                  <Maximize2 size={13} />
                  <span className="hidden sm:inline">Inspect 3D Modal</span>
                </button>
              </div>
            </div>

            {/* Active Stage Info Banner */}
            <div className="px-4 py-2.5 bg-background/50 border-b border-border/60 flex items-center justify-between text-xs flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-foreground truncate max-w-[280px] sm:max-w-md">
                  {stageCert.title}
                </span>
                <span className="text-muted-foreground">· {stageCert.issuer}</span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span>{stageCert.date}</span>
                {stageCert.verificationUrl ? (
                  <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                    <ShieldCheck size={11} /> Verified
                  </span>
                ) : (
                  <span className="text-muted-foreground opacity-60">Academic Record</span>
                )}
              </div>
            </div>

            {/* 3D Paper Viewport */}
            <div className="shader-frame border-0 rounded-none h-[420px] sm:h-[500px] lg:h-[560px] relative">
              <ThreeDPaper variant="certificate" certificateData={stageCertData} />
            </div>
          </div>
        </motion.div>

        {/* Category Filters */}
        <motion.div variants={fadeUp} className="mb-6 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: "all", label: "All Credentials", count: certifications.length },
              { id: "verified", label: "Verified Online", count: certifications.filter((c) => !!c.verificationUrl).length },
              { id: "ai", label: "AI & Machine Learning", count: certifications.filter((c) => /ai|generative|prompt|python/i.test(c.title)).length },
              { id: "web", label: "Web & Full Stack", count: certifications.filter((c) => /web|stack/i.test(c.title)).length },
              { id: "internships", label: "Internships", count: certifications.filter((c) => /internship/i.test(c.title)).length },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all duration-200 border whitespace-nowrap ${
                  activeCategory === tab.id
                    ? "bg-primary text-primary-foreground border-primary font-bold shadow-sm"
                    : "border-border bg-card/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {tab.label} <span className="opacity-60 ml-1 text-[10px]">({tab.count})</span>
              </button>
            ))}
          </div>

          <span className="text-xs font-mono text-muted-foreground hidden md:inline">
            Click any certificate card to inspect in 3D modal
          </span>
        </motion.div>

        {/* Grid of All Certificates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredCerts.map((cert) => {
            const isVerifiable = !!cert.verificationUrl;
            return (
              <motion.div
                key={cert.id}
                variants={fadeUp}
                onClick={() => openCertInModal(cert.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openCertInModal(cert.id);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${cert.title} in 3D modal`}
                className="group relative flex flex-col card-dark overflow-hidden p-5 sm:p-6 cursor-pointer hover:border-primary/50 transition-all duration-300 hover:shadow-xl"
              >
                {/* Gold specular top line on hover */}
                <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                {/* Header row */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted group-hover:border-primary/40 group-hover:bg-primary/10 transition-colors">
                    <FileCheck size={16} strokeWidth={1.5} className="text-primary" />
                  </div>

                  <div className="flex items-center gap-2">
                    {isVerifiable ? (
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[9px] font-mono uppercase tracking-widest text-emerald-400">
                        <ShieldCheck size={9} strokeWidth={1.5} />
                        Verified
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60">
                        <Lock size={9} strokeWidth={1.5} />
                        Credential
                      </div>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 space-y-2">
                  <h3 className="font-display text-sm font-bold text-foreground group-hover:text-primary transition-colors duration-250 line-clamp-2 leading-snug">
                    {cert.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {cert.issuer}
                  </p>
                </div>

                {/* Footer with 3D Inspect Action */}
                <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                  <span>{cert.date}</span>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-primary group-hover:underline">
                      <Sparkles size={11} />
                      <span>3D View</span>
                    </span>

                    {isVerifiable && (
                      <a
                        href={cert.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 rounded text-muted-foreground hover:text-emerald-400 transition-colors"
                        title="Direct Verification Link"
                        aria-label={`Direct verification link for ${cert.title}`}
                      >
                        <ArrowUpRight size={13} />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Fullscreen 3D Certificate Modal */}
      <CertificateModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        certificates={certifications}
        initialCertificateId={activeModalCertId}
        recipientName={recipientName}
      />
    </section>
  );
};

export default memo(Certifications);
