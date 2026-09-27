import { memo } from "react";
import { motion, type Variants } from "framer-motion";

import { usePortfolio } from "../hooks/usePortfolio";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0, duration: 0.42 } },
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045 } },
};

const About = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <section id="about" className="section-pad">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        {/* Section header */}
        <motion.div variants={fadeUp} className="mb-14 sm:mb-18">
          <h2 className="section-title">About</h2>
          <div className="section-rule" />
        </motion.div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10 lg:gap-16 items-start">

          {/* Left: Bio + stats */}
          <div className="space-y-8">
            <motion.p
              variants={fadeUp}
              className="max-w-xl text-base leading-7 text-foreground sm:text-lg"
            >
              {data.personalInfo.description}
            </motion.p>
            <motion.p variants={fadeUp} className="text-sm text-muted-foreground">
              {data.personalInfo.name}
              <span className="mx-2 text-border" aria-hidden="true">/</span>
              {data.personalInfo.title}
            </motion.p>
          </div>

          {/* Right: Profile image */}
          <motion.div variants={fadeUp} className="mx-auto w-full max-w-sm lg:max-w-none">
            <div className="relative rounded-2xl overflow-hidden border border-border bg-card aspect-[4/5]">
              <img
                src={data.personalInfo.profileImage || "/profile-image/me.JPG"}
                alt={data.personalInfo.name}
                width={420}
                height={525}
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
                className="h-full w-full object-cover grayscale hover:grayscale-0 transition-all duration-700 hover:scale-105"
              />
              {/* Gradient overlay */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 pt-16 text-white sm:p-6">
                <p className="font-display text-base font-semibold">{data.personalInfo.name}</p>
                <p className="mt-1 text-sm text-white/80">{data.personalInfo.title}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default memo(About);
