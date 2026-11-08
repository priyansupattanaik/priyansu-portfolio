"use client";

import { useRef } from "react";
import { useScroll, useSpring, useTransform } from "motion/react";
import { profile } from "@/content/profile";
import { IdBadge } from "@/components/badge/IdBadge";
import { Lanyard } from "@/components/badge/Lanyard";
import { Parallax } from "@/components/motion/Parallax";
import { springs } from "@/components/motion/config";
import { useReduce, useWide } from "@/components/motion/gate";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { motion } from "motion/react";

export function Hero() {
  const wrap = useRef<HTMLElement>(null);
  const wide = useWide();
  const reduce = useReduce();
  const on = wide && !reduce;
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end start"] });
  const progress = useSpring(scrollYProgress, springs.scrub);
  const opacity = useTransform(progress, [0.4, 1], [1, 0.25]);
  const badgeScale = useTransform(progress, [0, 1], [1, 1.1]);
  const badgeTurn = useTransform(progress, [0, 1], [0, 4]);

  return (
    <section id="hero" ref={wrap} className="hero band" data-hero="">
      <div className="hero-sticky" id="hero-sticky">
        <Lanyard />
        <div className="wrap hero-grid">
          <motion.div className="hero-copy" style={on ? { opacity } : undefined}>
            <Parallax className="hero-copy-shift" progress={progress} range={[0.4, 1]} output={["0vh", "-10vh"]}>
              <div className="hero-chip">
                <Pill tone="mint" shadow>
                  <span className="ink-sq" aria-hidden="true" />
                  {profile.availability}
                </Pill>
              </div>
              <h1 className="hero-name" data-hero-name="">
                <span className="hero-line">{profile.given}</span>
                <span className="hero-line hero-line-2">{profile.family}</span>
              </h1>
              <div className="hero-pill">
                <Pill tone="cobalt" shadow className="title-pill">
                  {profile.title}
                </Pill>
              </div>
              <div className="hero-actions">
                <div className="hero-btn">
                  <Button href={`mailto:${profile.email}`} tone="cobalt">Email me</Button>
                </div>
                <div className="hero-btn hero-btn-2">
                  <Button href={profile.github} external tone="card">GitHub</Button>
                </div>
              </div>
            </Parallax>
          </motion.div>
          <motion.div className="hero-badge-col" style={on ? { scale: badgeScale, rotate: badgeTurn } : undefined}>
            <Parallax progress={progress} range={[0, 1]} output={["0vh", "6vh"]}>
              <IdBadge />
            </Parallax>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
