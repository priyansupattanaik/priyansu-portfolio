"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { RouteScroll } from "@/components/route/RouteScroll";
import { Footer } from "@/components/sections/Footer";
import { Nav } from "@/components/sections/Nav";
import { SolarSync } from "@/components/sections/SolarSync";
import { AnnotatedCursor } from "@/components/ui/AnnotatedCursor";
import { PointerSheen } from "@/components/ui/PointerSheen";
import { ScrollProgress } from "@/components/ui/ScrollProgress";

export function SiteFrame({ children }: { children: ReactNode }) {
  const glance = usePathname() === "/widget";
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="surface-grain" aria-hidden="true" />
      <div className="arch-rails" aria-hidden="true" />
      <SolarSync />
      <MotionRoot />
      {glance ? null : <AnnotatedCursor />}
      {glance ? null : <PointerSheen />}
      {glance ? null : <ScrollProgress />}
      {glance ? null : <RouteScroll />}
      {glance ? null : <Nav />}
      {children}
      {glance ? null : <Footer />}
    </>
  );
}
