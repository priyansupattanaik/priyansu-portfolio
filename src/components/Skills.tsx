import { lazy, Suspense, memo } from "react";
import { motion, type Variants } from "framer-motion";
import { Zap, Github, ArrowUpRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import { Skeleton } from "./ui/Skeleton";

const GitHubActivity = lazy(() => import("./ui/github-activity"));

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EASE } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

/** Single marquee row for one category */
const MarqueeRow = memo(function MarqueeRow({
  skills,
  reverse = false,
  duration = 28,
}: {
  skills: { name: string; image?: string }[];
  reverse?: boolean;
  duration?: number;
}) {
  // Tripled array for seamless loop with calc(-100% / 3) keyframe
  const tripled = [...skills, ...skills, ...skills];

  return (
    <div className="marquee-wrapper overflow-hidden marquee-fade">
      <div
        className={`marquee-track ${reverse ? "marquee-track-reverse" : ""}`}
        style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
      >
        {tripled.map((skill, i) => (
          <div
            key={`${skill.name}-${i}`}
            className="flex items-center gap-2.5 mx-2 px-4 py-2.5 rounded-xl border border-border bg-card text-sm text-muted-foreground whitespace-nowrap hover:border-primary/40 hover:text-foreground transition-all duration-200 cursor-default"
          >
            {skill.image && (
              <img
                src={skill.image}
                alt={skill.name}
                width={16}
                height={16}
                decoding="async"
                className="h-4 w-4 object-contain opacity-70"
                loading="lazy"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
              />
            )}
            <span className="text-[12px] font-medium">{skill.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
});

MarqueeRow.displayName = "MarqueeRow";

const Skills = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section id="skills" className="section-pad">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        {/* Header */}
        <motion.div variants={fadeUp} className="mb-14">
          <span className="section-eyebrow">
            <Zap size={10} className="text-primary" />
            Skills
          </span>
          <h2 className="section-title">What I build with.</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Marquee rows — one per category */}
        <div className="space-y-6">
          {data.skills.map((category, idx) => (
            <motion.div key={category.name} variants={fadeUp}>
              {/* Category label */}
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground mb-3 px-1">
                {category.name}
              </p>
              <MarqueeRow
                skills={category.skills}
                reverse={idx % 2 === 1}
                duration={20 + idx * 4}
              />
            </motion.div>
          ))}
        </div>

        {/* GitHub Activity Card */}
        <motion.div variants={fadeUp} className="mt-16 sm:mt-20 pt-10 border-t border-border/40 flex flex-col items-center">
          <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.2em] text-primary mb-2">
                <Github size={11} className="text-primary" />
                Open Source
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                GitHub Contributions & Activity
              </h3>
            </div>
            <a
              href="https://github.com/priyansupattanaik"
              target="_blank"
              rel="noopener noreferrer"
              className="group btn-ghost inline-flex items-center gap-2 px-4 py-2 text-xs font-mono"
            >
              <Github size={14} className="text-primary" />
              <span>@priyansupattanaik</span>
              <ArrowUpRight size={12} className="text-muted-foreground group-hover:text-primary transition-colors" />
            </a>
          </div>

          <div className="w-full flex justify-center overflow-x-auto no-scrollbar py-2">
            <Suspense
              fallback={
                <div className="w-full max-w-4xl p-6 rounded-[24px] border border-border bg-card space-y-4">
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-28 w-full" />
                </div>
              }
            >
              <GitHubActivity
                username="priyansupattanaik"
                showMonths={true}
                className="w-full max-w-4xl"
              />
            </Suspense>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default memo(Skills);

