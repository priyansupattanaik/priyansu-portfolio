"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { HeroSilkCanvas } from "@/components/sections/HeroSilkCanvas";
import { SiteAmbient } from "@/components/sections/SiteAmbient";
import { getSolarPhase, subscribeSolar } from "@/lib/solar-sync";
import type { SolarPhase } from "@/lib/solar";

function subscribeClient(): () => void {
  return () => {};
}
function clientMounted(): boolean {
  return true;
}
function serverMounted(): boolean {
  return false;
}
function serverPhase(): SolarPhase {
  return "night";
}

export function HeroAtmosphere() {
  const mounted = useSyncExternalStore(subscribeClient, clientMounted, serverMounted);
  const solarPhase = useSyncExternalStore(subscribeSolar, getSolarPhase, serverPhase);

  return (
    <>
      <div className="hero-atmosphere" data-solar-phase={solarPhase} aria-hidden="true">
        <div className="hero-atmo-sky" />
        <div className="hero-atmo-aureole" />
        <div className="hero-atmo-shaft" />
        <HeroSilkCanvas />
      </div>
      {mounted ? createPortal(<SiteAmbient phase={solarPhase} />, document.body) : null}
    </>
  );
}
