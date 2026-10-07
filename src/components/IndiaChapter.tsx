import { memo } from "react";
import { Sparkles, Code2, Globe2 } from "lucide-react";
import { MandalaMotif, ToranaArchMotif, JaliPattern } from "./IndiaMotifs";

const IndiaChapter = () => {
  return (
    <section id="india-roots" className="relative section-pad overflow-hidden">
      {/* Background soft ambient gradient: Indigo to Terracotta */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] rounded-full pointer-events-none blur-[130px] opacity-40"
        style={{
          background:
            "radial-gradient(circle, rgba(233, 108, 47, 0.22) 0%, rgba(106, 136, 226, 0.18) 50%, transparent 80%)",
        }}
        aria-hidden="true"
      />

      <JaliPattern opacity={0.025} />

      <div className="relative z-10 w-full">
        {/* Section Header */}
        <div className="mb-12 sm:mb-16">
          <span className="section-eyebrow">
            <ToranaArchMotif size={14} className="w-3.5 h-3.5 text-saffron-600" />
            <span>The India Chapter</span>
          </span>
          <h2 className="section-title">
            Built from India. Designed for Real Constraints.
          </h2>
          <div className="section-rule" />
        </div>

        {/* Lead Narrative */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <p className="font-display text-2xl sm:text-3xl text-[#1F1F1F] font-normal leading-snug tracking-tight">
            Indian digital infrastructure processes billions of transactions across heterogeneous networks every single day.
          </p>
          <p className="mt-4 text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
            Building software here teaches an unshakeable respect for reliability: graceful degradation under patchy data connections, lightweight payloads, strict idempotency, and inclusive interfaces. That mindset shapes every architectural decision I make.
          </p>
        </div>

        {/* Dual Editorial Photography & Heritage Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
          {/* Card 1: Eastern India / Odisha Architectural Heritage (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-stone-200 bg-white shadow-sm flex flex-col justify-between group">
            <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
              <img
                src="/india-odisha-heritage.jpg"
                alt="Architectural stone carving and heritage craftsmanship in Odisha"
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-6">
                <div className="text-white">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-saffron-300 font-medium">
                    Heritage · Bhubaneswar &amp; Konark
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-normal mt-1 text-white">
                    Centuries of Precision Masonry &amp; Geometrical Rigor
                  </h3>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 bg-white flex-1 flex flex-col justify-between">
              <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                Odisha’s ancient architectural heritage was built on mathematical harmony and endurance across millennia. Translating that heritage to modern engineering means prioritizing lasting system foundations over ephemeral hype.
              </p>
              <div className="mt-5 pt-4 border-t border-stone-200/80 flex items-center justify-between text-xs font-mono text-stone-500">
                <span>Origin: Odisha, India</span>
                <span className="text-saffron-700 font-serif">ପ୍ରଣାମ (Pranāma)</span>
              </div>
            </div>
          </div>

          {/* Card 2: Modern Indian Engineering & Collaborative Spirit (5 cols) */}
          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-stone-200 bg-white shadow-sm flex flex-col justify-between group">
            <div className="relative aspect-[16/11] overflow-hidden bg-stone-100">
              <img
                src="/india-modern-engineering.jpg"
                alt="Contemporary software engineering collaboration in India"
                width={600}
                height={412}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-6">
                <div className="text-white">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-saffron-300 font-medium">
                    Frontier · Mumbai &amp; Bangalore
                  </span>
                  <h3 className="font-display text-xl font-normal mt-1 text-white">
                    Next-Generation Systems for Bharat
                  </h3>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 bg-white flex-1 flex flex-col justify-between">
              <p className="text-sm text-[#4A4A4A] leading-relaxed">
                From CDAC’s advanced computing labs to fast-moving product teams, modern Indian engineering thrives at the intersection of scale, frugality, and technical depth.
              </p>
              <div className="mt-5 pt-4 border-t border-stone-200/80 flex items-center gap-2 text-xs font-mono text-saffron-700 font-medium">
                <MandalaMotif size={18} className="w-4 h-4 text-saffron-600" />
                <span>Building for the next billion users</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Pillars of India-Rooted Engineering */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-stone-200/90 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-saffron-50 border border-saffron-200 flex items-center justify-center text-saffron-600 mb-4">
              <Code2 size={20} />
            </div>
            <h4 className="font-display text-lg font-normal text-[#1F1F1F] mb-2">
              Frugal Architecture
            </h4>
            <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
              Maximizing computing throughput with low operational overhead. Clean database schemas, fast caching, and small bundle sizes.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-stone-200/90 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-indigoAccent-50 border border-indigoAccent-200 flex items-center justify-center text-indigoAccent-600 mb-4">
              <Globe2 size={20} />
            </div>
            <h4 className="font-display text-lg font-normal text-[#1F1F1F] mb-2">
              Resilient Networks
            </h4>
            <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
              Designed with optimistic UI, offline tolerance, retry backoff, and robust error boundaries that protect the user experience.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-stone-200/90 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-moss-50 border border-moss-100 flex items-center justify-center text-moss-700 mb-4">
              <Sparkles size={20} />
            </div>
            <h4 className="font-display text-lg font-normal text-[#1F1F1F] mb-2">
              Linguistic &amp; User Depth
            </h4>
            <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
              Accessible typography, sensible cognitive load, and architectures capable of handling multilingual workflows and multimodal data.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(IndiaChapter);
