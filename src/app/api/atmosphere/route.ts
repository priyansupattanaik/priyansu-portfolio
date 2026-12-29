import { NextResponse } from "next/server";
import { FALLBACK_SOLAR_TIMING, type SolarTiming } from "@/lib/atmosphere";

interface OpenMeteoResponse {
  utc_offset_seconds?: unknown;
  current?: { cloud_cover?: unknown };
  daily?: { sunrise?: unknown; sunset?: unknown };
}

function json(timing: SolarTiming) {
  return NextResponse.json(timing, { headers: { "Cache-Control": "private, no-store" } });
}

function parseCoordinate(raw: string | null, min: number, max: number, fallback: number): number {
  const parsed = Number(raw);
  if (raw === null || raw.trim() === "" || !Number.isFinite(parsed) || parsed < min || parsed > max) {
    return fallback;
  }
  return Math.round(parsed * 10) / 10;
}

/** Resolves local sunrise/sunset timing for the automatic solar theme engine. */
export async function GET(request: Request) {
  const lat = parseCoordinate(request.headers.get("x-vercel-ip-latitude"), -90, 90, 20.3);
  const lon = parseCoordinate(request.headers.get("x-vercel-ip-longitude"), -180, 180, 85.8);
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=cloud_cover&daily=sunrise,sunset&timezone=auto&forecast_days=1`;
    const response = await fetch(url, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return json(FALLBACK_SOLAR_TIMING);

    const data = (await response.json()) as OpenMeteoResponse;
    const rawCloud = data?.current?.cloud_cover;
    const cloudCover =
      typeof rawCloud === "number" && Number.isFinite(rawCloud)
        ? Math.max(0, Math.min(100, rawCloud))
        : null;
    const sunrise =
      Array.isArray(data?.daily?.sunrise) && typeof data.daily.sunrise[0] === "string"
        ? data.daily.sunrise[0]
        : null;
    const sunset =
      Array.isArray(data?.daily?.sunset) && typeof data.daily.sunset[0] === "string"
        ? data.daily.sunset[0]
        : null;
    const utcOffsetSeconds =
      typeof data?.utc_offset_seconds === "number" && Number.isFinite(data.utc_offset_seconds)
        ? data.utc_offset_seconds
        : null;

    if (!sunrise || !sunset) return json(FALLBACK_SOLAR_TIMING);

    return json({ sunrise, sunset, cloudCover, utcOffsetSeconds, source: "live" });
  } catch {
    return json(FALLBACK_SOLAR_TIMING);
  }
}
