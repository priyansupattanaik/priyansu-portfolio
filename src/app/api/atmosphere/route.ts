import { NextResponse } from "next/server";
import { mapWmoToAtmosphere } from "@/lib/atmosphere";

interface OpenMeteoResponse {
  utc_offset_seconds?: unknown;
  current?: {
    weather_code?: unknown;
    is_day?: unknown;
    cloud_cover?: unknown;
  };
  daily?: {
    sunrise?: unknown;
    sunset?: unknown;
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

/** Resolves live weather-driven atmosphere and solar timing from Vercel geo headers via Open-Meteo. */
export async function GET(request: Request) {
  const lat = parseCoordinate(request.headers.get("x-vercel-ip-latitude"), -90, 90);
  const lon = parseCoordinate(request.headers.get("x-vercel-ip-longitude"), -180, 180);

  if (lat === null || lon === null) {
    return fallbackResponse();
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,is_day,cloud_cover&daily=sunrise,sunset&timezone=auto&forecast_days=1`;
    const response = await fetch(url, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(2500),
    });

    if (!response.ok) {
      return fallbackResponse();
    }

    const data = (await response.json()) as OpenMeteoResponse;
    const code = data?.current?.weather_code;
    const rawIsDay = data?.current?.is_day;

    if (
      typeof code !== "number" ||
      !Number.isFinite(code) ||
      (rawIsDay !== 0 && rawIsDay !== 1)
    ) {
      return fallbackResponse();
    }

    const isDay = rawIsDay === 1;
    const state = mapWmoToAtmosphere(code, isDay);
    const rawCloudCover = data?.current?.cloud_cover;
    const cloudCover =
      typeof rawCloudCover === "number" && Number.isFinite(rawCloudCover)
        ? Math.max(0, Math.min(100, rawCloudCover))
        : undefined;
    const sunrise =
      Array.isArray(data?.daily?.sunrise) && typeof data.daily.sunrise[0] === "string"
        ? data.daily.sunrise[0]
        : null;
    const sunset =
      Array.isArray(data?.daily?.sunset) && typeof data.daily.sunset[0] === "string"
        ? data.daily.sunset[0]
        : null;
    const utcOffsetSeconds =
      typeof data?.utc_offset_seconds === "number" &&
      Number.isFinite(data.utc_offset_seconds)
        ? data.utc_offset_seconds
        : null;

    return NextResponse.json(
      {
        state,
        isDay,
        cloudCover,
        sunrise,
        sunset,
        utcOffsetSeconds,
        source: "live" as const,
      },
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
