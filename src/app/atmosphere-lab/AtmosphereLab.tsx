"use client";

import { useRef, useState } from "react";
import { SeasonalBackdrop } from "@/components/sections/SeasonalBackdrop";
import { OCCASIONS, type OccasionId } from "@/lib/occasion-data";
import { resolveOccasions, resolveSeason } from "@/lib/calendar";
import type { AtmosphereState, Hemisphere, Season } from "@/lib/atmosphere";
import type { SolarPhase } from "@/lib/solar";
import "./lab.css";

const seasons: Season[] = ["winter", "spring", "summer", "autumn"];
const phases: SolarPhase[] = ["night", "twilight", "dawn", "day", "golden", "dusk"];
const weather: AtmosphereState[] = ["sun", "rain", "snow", "night"];

export function AtmosphereLab() {
  const [dateText, setDateText] = useState("2027-03-22");
  const [country, setCountry] = useState("IN");
  const [hemisphere, setHemisphere] = useState<Hemisphere>("north");
  const [selection, setSelection] = useState<OccasionId | "automatic" | "none">("automatic");
  const [phase, setPhase] = useState<SolarPhase>("day");
  const [condition, setCondition] = useState<AtmosphereState>("sun");
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const rippleId = useRef(0);
  const date = new Date(dateText + "T12:00:00");
  const valid = !Number.isNaN(date.getTime());
  const season = resolveSeason(valid ? date : new Date(), hemisphere);
  const matches = valid ? resolveOccasions(date, country.toUpperCase()) : [];
  const id = selection === "automatic" ? matches[0]?.id ?? null : selection === "none" ? null : selection;
  return (
    <main className="atmosphere-lab">
      <h1>Atmosphere checker</h1>
      <p>Development only. These controls affect this preview alone.</p>
      <div className="lab-fields">
        <label>Date <input aria-label="Date" type="date" value={dateText} onChange={(e) => setDateText(e.target.value)} /></label>
        <label>Country code <input maxLength={2} value={country} onChange={(e) => setCountry(e.target.value.toUpperCase())} /></label>
        <label>Hemisphere <select aria-label="Hemisphere" value={hemisphere} onChange={(e) => setHemisphere(e.target.value as Hemisphere)}>
          <option value="north">North</option><option value="south">South</option>
        </select></label>
        <label>Occasion <select aria-label="Occasion" value={selection} onChange={(e) => setSelection(e.target.value as typeof selection)}>
          <option value="automatic">Automatic for date</option><option value="none">Season only</option>
          {Object.entries(OCCASIONS).map(([key, entry]) => <option key={key} value={key}>{entry.label}</option>)}
        </select></label>
        <label>Time of day <select aria-label="Time of day" value={phase} onChange={(e) => setPhase(e.target.value as SolarPhase)}>
          {phases.map((value) => <option key={value}>{value}</option>)}
        </select></label>
        <label>Weather <select aria-label="Weather" value={condition} onChange={(e) => setCondition(e.target.value as AtmosphereState)}>
          {weather.map((value) => <option key={value}>{value}</option>)}
        </select></label>
      </div>
      <p>Season: <strong>{season}</strong> · Scene: <strong>{id ? OCCASIONS[id].label : "Seasonal landscape"}</strong></p>
      <p>Calendar matches: {matches.map((match) => match.label).join(", ") || "None"}</p>
      <div className="lab-preview hero-atmosphere" data-solar-phase={phase}
        onPointerMove={(event) => {
          if (event.pointerType === "touch") return;
          const rect = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width;
          const y = (event.clientY - rect.top) / rect.height;
          const style = event.currentTarget.style;
          style.setProperty("--scene-x", (x - .5) * -14 + "px");
          style.setProperty("--scene-y", (y - .5) * -8 + "px");
          style.setProperty("--light-x", x * 100 + "%");
          style.setProperty("--light-y", y * 100 + "%");
          style.setProperty("--light-active", "1");
          style.setProperty("--shadow-x", (.5 - x) * 5 + "px");
          style.setProperty("--shadow-y", (.5 - y) * 2 + "px");
        }}
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const ripple = { id: ++rippleId.current, x: event.clientX - rect.left, y: event.clientY - rect.top };
          setRipples((current) => [...current.slice(-3), ripple]);
        }}
        onPointerLeave={(event) => {
          for (const property of ["--scene-x", "--scene-y", "--light-x", "--light-y", "--light-active", "--shadow-x", "--shadow-y"]) {
            event.currentTarget.style.removeProperty(property);
          }
        }}>
        <SeasonalBackdrop season={season} phase={phase} occasion={id}
          snowman={season === "winter" && (!id || id === "christmas" || id === "new-year")}
          weather={condition} />
        {ripples.map((ripple) => <span key={ripple.id} className="lab-ripple"
          style={{ left: ripple.x, top: ripple.y }}
          onAnimationEnd={() => setRipples((current) => current.filter((item) => item.id !== ripple.id))} />)}
        <div className="lab-preview-label">Move or click to interact</div>
      </div>
      <p>Season boundaries use meteorological seasons. Lunar dates may vary by region.</p>
      <p>Seasons: {seasons.join(", ")}. Change the date to inspect each transition.</p>
    </main>
  );
}
