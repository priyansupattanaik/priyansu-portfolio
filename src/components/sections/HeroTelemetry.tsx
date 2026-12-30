"use client";

import { useSyncExternalStore } from "react";
import type { SolarPhase } from "@/lib/solar";
import { getSolarPhase, subscribeSolar } from "@/lib/solar-sync";

function formatPhase(phase: SolarPhase): string {
  return phase === "day" ? "DAYLIGHT" : phase.toUpperCase();
}

export function HeroTelemetry() {
  const phase = useSyncExternalStore(subscribeSolar, getSolarPhase, () => "night" as const);

  return (
    <div className="hero-telemetry">
      <div className="hero-telemetry-rule" aria-hidden="true" />
      <p className="hero-telemetry-readout">
        20.29° N · BHUBANESWAR · SOLAR SYNC · {formatPhase(phase)}
      </p>
    </div>
  );
}
