import { memo } from "react";
import { ArrowUpRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { ToranaArchMotif } from "./IndiaMotifs";

const Certifications = () => {
  const { data } = usePortfolio();
  const certifications = data?.certifications || [];

  if (!certifications.length) return null;

  return (
    <section id="certifications" className="section-pad w-full">
      <div className="w-full">
        {/* Editorial Section Header */}
        <div className="mb-12 sm:mb-16">
          <span className="section-eyebrow">
            <ToranaArchMotif size={14} className="w-3.5 h-3.5 text-saffron-600" />
            <span>Credentials</span>
          </span>
          <h2 className="section-title">Certifications.</h2>
          <div className="section-rule" />
        </div>

        {/* Plain 2-column list (DELETE ThreeDPaper / 3D stage entirely) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          {certifications.map((cert, idx) => (
            <div
              key={cert.id || idx}
              className="py-4 border-b border-stone-200/80 flex items-baseline justify-between gap-4 group"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-normal text-[#1F1F1F] tracking-tight truncate group-hover:text-saffron-700 transition-colors">
                    {cert.title}
                  </h3>
                  {cert.verificationUrl && (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-stone-400 hover:text-saffron-600 transition-colors"
                      title="Verify credential"
                      aria-label={`Verify ${cert.title}`}
                    >
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
                <p className="text-xs text-[#767676] font-mono mt-1">
                  {cert.issuer}
                </p>
              </div>

              <span className="text-xs font-mono text-stone-400 shrink-0">
                {cert.date}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(Certifications);
