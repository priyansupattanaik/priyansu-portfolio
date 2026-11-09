"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useSyncExternalStore } from "react";
import { profile } from "@/content/profile";
import { tokenNumber } from "@/components/motion/config";
import Image from "next/image";
import { Barcode } from "./Barcode";

type Limits = { x: number; y: number; stiff: number; damp: number; elastic: number; div: number; rot: number };

let limitCache: Limits | null = null;

function readLimits() {
  if (!limitCache) {
    limitCache = {
      x: tokenNumber("--drag-x"),
      y: tokenNumber("--drag-y"),
      stiff: tokenNumber("--spring-stiff"),
      damp: tokenNumber("--spring-damp"),
      elastic: tokenNumber("--drag-elastic"),
      div: tokenNumber("--drag-div"),
      rot: tokenNumber("--drag-rot"),
    };
  }
  return limitCache;
}

function useLimits() {
  return useSyncExternalStore(() => () => {}, readLimits, () => null);
}

export function IdBadge() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const limits = useLimits();

  const rotate = useTransform(x, (value) => {
    const div = limits?.div || 1;
    const max = limits?.rot || 0;
    return Math.max(-max, Math.min(max, value / div));
  });

  return (
    <div className="badge-drop">
      <motion.div
        className="badge-drag"
        data-badge=""
        role="img"
        aria-label="ID badge: Priyansu Pattanaik, AI Engineer"
        tabIndex={-1}
        drag={Boolean(limits) && !reduce}
        dragMomentum={false}
        dragElastic={limits?.elastic ?? 0}
        dragConstraints={limits ? { left: -limits.x, right: limits.x, top: 0, bottom: limits.y } : undefined}
        style={{ x, y, rotate }}
        onDragStart={() => {
          document.querySelector<HTMLElement>("[data-badge]")?.setAttribute("data-dragging", "true");
        }}
        onDragEnd={() => {
          if (!limits) return;
          const spring = { type: "spring" as const, stiffness: limits.stiff, damping: limits.damp };
          void Promise.all([animate(x, 0, spring).finished, animate(y, 0, spring).finished]).then(() => {
            document.querySelector("[data-badge]")?.removeAttribute("data-dragging");
          });
        }}
      >
        <div className="badge-sway">
        <div className="badge">
          <span className="lift-s" data-shadow="" aria-hidden="true" />
          <div className="badge-face">
            <div id="badge-slot" className="slot" data-slot="" />
            <div className="badge-photo">
              <Image
                src="/badge-photo.jpg"
                alt="Priyansu Pattanaik"
                width={112}
                height={136}
                className="badge-id-photo"
                priority
                unoptimized
              />
            </div>
            <div className="badge-meta">
              <p className="badge-name">{profile.name}</p>
              <p className="badge-role">{profile.title}</p>
              <Barcode name={profile.name} />
            </div>
          </div>
        </div>
        </div>
      </motion.div>
    </div>
  );
}
