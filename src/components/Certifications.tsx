import { memo, useState, useMemo } from "react";
import { motion, type Variants } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { ThreeDPaper, type CertificateData } from "@designcodeio/threeui";
import "@designcodeio/threeui/style.css";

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
  const [stageCertIndex, setStageCertIndex] = useState(0);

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

    let credentialId = stageCert.id ? `REF · ${stageCert.id.toUpperCase()}` : "CREDENTIAL";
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
      imageUrl: stageCert.imageUrl,
      imageWidth: stageCert.imageWidth,
      imageHeight: stageCert.imageHeight,
    };
  }, [stageCert, recipientName]);

  const handleStagePrev = () => {
    if (!certifications.length) return;
    setStageCertIndex((prev) => (prev - 1 + certifications.length) % certifications.length);
  };

  const handleStageNext = () => {
    if (!certifications.length) return;
    setStageCertIndex((prev) => (prev + 1) % certifications.length);
  };

  if (!data || !stageCert) return null;

  return (
    <section id="certifications" className="section-pad w-full">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        <motion.div variants={fadeUp} className="mb-8">
          <h2 className="section-title">Certifications</h2>
          <div className="section-rule mt-4" />
        </motion.div>

        <motion.div variants={fadeUp}>
          <div className="relative rounded-2xl overflow-hidden border border-border bg-card shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/40 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
              </div>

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
              </div>
            </div>

            <div className="px-4 py-2.5 bg-background/50 border-b border-border/60 flex items-center justify-between text-xs flex-wrap gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-foreground truncate max-w-[280px] sm:max-w-md">
                  {stageCert.title}
                </span>
                <span className="text-muted-foreground truncate">· {stageCert.issuer}</span>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">{stageCert.date}</span>
            </div>

            <div className="shader-frame border-0 rounded-none h-[460px] sm:h-[560px] lg:h-[640px] relative">
              <ThreeDPaper variant="certificate" certificateData={stageCertData} />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default memo(Certifications);
