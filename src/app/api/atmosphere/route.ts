import { NextResponse } from "next/server";
import { mapWmoToAtmosphere } from "@/lib/atmosphere";

interface OpenMeteoResponse {
  current?: {
    weather_code?: unknown;
    is_day?: unknown;
  };
}

function parseCoordinate(raw: string | null, min: number, max: number): number | null {
  if (raw === null || raw.trim() === "") return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return null;
  return Math.round(parsed * 10) / 10;
}

function fallbackResponse() {
  return NextResponse.json(
    { state: null, source: "fallback" as const },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** Resolves live weather-driven atmosphere from Vercel geo headers via Open-Meteo. */
export async function GET(request: Request) {
  const lat = parseCoordinate(request.headers.get("x-vercel-ip-latitude"), -90, 90);
  const lon = parseCoordinate(request.headers.get("x-vercel-ip-longitude"), -180, 180);

  if (lat === null || lon === null) {
    return fallbackResponse();
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,is_day`;
    const response = await fetch(url, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(2500),
    });

    if (!response.ok) {
      return fallbackResponse();
    }

    const data = (await response.json()) as OpenMeteoResponse;
    const code = data?.current?.weather_code;
    const isDay = data?.current?.is_day;

    if (
      typeof code !== "number" ||
      !Number.isFinite(code) ||
      (isDay !== 0 && isDay !== 1)
    ) {
      return fallbackResponse();
    }

    const state = mapWmoToAtmosphere(code, isDay === 1);
    return NextResponse.json(
      { state, source: "live" as const },
      {
        headers: {
          "Cache-Control": "public, max-age=900, stale-while-revalidate=1800",
        },
      },
    );
  } catch {
    return fallbackResponse();
  }
}
