import { NextResponse } from "next/server";
import { siteManifest } from "@/lib/webManifest";

export function GET() {
  return new NextResponse(JSON.stringify(siteManifest("glance")), {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
