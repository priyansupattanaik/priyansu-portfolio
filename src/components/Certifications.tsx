import { memo } from "react";
import { ArrowUpRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";

const Certifications = () => {
  const { data } = usePortfolio();
  const certifications = data?.certifications || [];

  if (!certifications.length) return null;

  return (
    <section id="certifications" className="section-pad w-full">
      <div className="w-full">
        {/* Editorial Section Header */}
        <div className="mb-14 sm:mb-20">
          <span className="section-eyebrow">Credentials</span>
          <h2 className="section-title">Certifications.</h2>
          <div className="section-rule" />
        </div>

        {/* Plain 2-column list (NO 3D Paper, NO stage) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
          {certifications.map((cert, idx) => (
            <div
              key={cert.id || idx}
              className="py-4 border-b border-white/[0.08] flex items-baseline justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-medium text-[#F5F5F7] tracking-tight truncate">
                    {cert.title}
                  </h3>
                  {cert.verificationUrl && (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-[#A1A1A6] hover:text-[#0A84FF] transition-colors"
                      title="Verify credential"
                      aria-label={`Verify ${cert.title}`}
                    >
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
                <p className="text-xs text-[#A1A1A6] font-mono mt-1">
                  {cert.issuer}
                </p>
              </div>

              <span className="text-xs font-mono text-[#6E6E73] shrink-0">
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
