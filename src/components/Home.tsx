import { useEffect, useRef } from "react";
import { motion, type Variants } from "framer-motion";
import { ArrowDown, MapPin, ArrowUpRight } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import defaultData from "../data/data.tsx";
import { useScrollTo } from "../hooks/useScrollTo";

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(8px)" },
  show: {
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: { duration: 0.8, ease: EASE },
  },
};

/** Lightweight canvas particle field — gold dots connected by thin lines */
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let isVisible = true;
    const particles: { x: number; y: number; vx: number; vy: number }[] = [];
    const COUNT = 60;
    const MAX_DIST = 130;

    let width = canvas.offsetWidth || window.innerWidth;
    let height = canvas.offsetHeight || window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth || window.innerWidth;
      height = canvas.offsetHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
      });
    }

    const isDark = () => document.documentElement.classList.contains("dark") ||
      !document.documentElement.classList.contains("light");

    const draw = () => {
      if (!isVisible) return;
      ctx.clearRect(0, 0, width, height);
      const dark = isDark();
      const dotColor = dark ? "rgba(200,160,80,0.55)" : "rgba(160,110,20,0.4)";
      const lineColor = dark ? "rgba(200,160,80," : "rgba(160,110,20,";

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_DIST) {
            const alpha = (1 - dist / MAX_DIST) * 0.25;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `${lineColor}${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (!prefersReducedMotion) {
        raf = requestAnimationFrame(draw);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        if (prefersReducedMotion) return;

        const visible = entry.isIntersecting;
        if (visible && !isVisible) {
          isVisible = true;
          raf = requestAnimationFrame(draw);
        } else if (!visible && isVisible) {
          isVisible = false;
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0 }
    );
    observer.observe(canvas);

    draw();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}

const Home = () => {
  const { data } = usePortfolio();
  const scrollTo = useScrollTo();
  const displayData = data || defaultData;
  const [firstName, ...rest] = displayData.personalInfo.name.split(" ");
  const lastName = rest.join(" ");

  return (
    <section id="home" className="relative min-h-[100dvh] overflow-hidden flex items-center">

      {/* ── Background: orbs + mesh + particle canvas ── */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute inset-0 mesh-grid opacity-30" />
        <div className="hero-orb hero-orb-a" />
        <div className="hero-orb hero-orb-b" />
        <div className="hero-orb hero-orb-c" />
        {/* Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_50%,transparent_30%,hsl(var(--background)/0.7)_100%)]" />
      </div>

      {/* Particle canvas */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none opacity-70">
        <ParticleCanvas />
      </div>

      {/* ── Content ── */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-8 pt-28 pb-20 sm:pt-36 flex flex-col items-center text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center"
        >
          {/* Eyebrow */}
          <motion.div variants={itemVariants} className="section-eyebrow">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
            </span>
            {displayData.personalInfo.title}
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={itemVariants}
            className="font-display text-[clamp(3.5rem,12vw,10rem)] font-black leading-[0.85] tracking-[-0.04em] text-foreground text-glow"
          >
            {firstName}
            <span className="text-primary">.</span>
            <br />
            <span className="text-[0.45em] font-light tracking-[-0.01em] text-muted-foreground">
              {lastName}
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="mt-8 max-w-xl text-pretty text-base sm:text-lg leading-8 text-muted-foreground"
          >
            {displayData.personalInfo.description}
          </motion.p>

          {/* CTAs */}
          <motion.div variants={itemVariants} className="mt-10 flex flex-col sm:flex-row gap-3 items-center">
            <a
              href="#projects"
              onClick={(e) => { e.preventDefault(); scrollTo("projects"); }}
              className="group btn-primary min-h-12 px-7 py-3.5"
            >
              <span>View Work</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/15 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight size={14} strokeWidth={2} />
              </span>
            </a>
            <a
              href={displayData.personalInfo.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost min-h-12 px-7 py-3.5"
            >
              Resume
            </a>
          </motion.div>

          {/* Meta */}
          <motion.div
            variants={itemVariants}
            className="tnum mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground"
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={11} strokeWidth={1.5} className="text-primary" />
              India
            </span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span>{displayData.projects.length}+ shipped projects</span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span>{displayData.certifications.length} certifications</span>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.button
        type="button"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        onClick={() => scrollTo("about")}
        className="hidden md:inline-flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-2 text-muted-foreground hover:text-primary transition-colors duration-300"
        aria-label="Scroll to about"
      >
        <span className="text-[9px] font-mono uppercase tracking-[0.25em]">Scroll</span>
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: EASE }}
        >
          <ArrowDown size={13} strokeWidth={1.5} />
        </motion.div>
      </motion.button>
    </section>
  );
};

export default Home;
