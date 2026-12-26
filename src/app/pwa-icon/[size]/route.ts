import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";
import { createElement } from "react";
import { markPath } from "@/lib/mark";

const ALLOWED_SIZES = new Set([192, 512]);

export function generateStaticParams() {
  return [{ size: "192" }, { size: "512" }];
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ size: string }> },
) {
  const { size: rawSize } = await context.params;
  const size = Number(rawSize);
  if (!ALLOWED_SIZES.has(size)) {
    return NextResponse.json({ error: "Unsupported icon size" }, { status: 404 });
  }

  const markSize = Math.round(size * (2 / 3));

  return new ImageResponse(
    createElement(
      "div",
      {
        style: {
          width: "100%",
          height: "100%",
          background: "#2F4BFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
      },
      createElement(
        "svg",
        { width: markSize, height: markSize, viewBox: "0 0 64 64" },
        createElement("path", { fill: "#FFFFFF", fillRule: "evenodd", d: markPath }),
      ),
    ),
    { width: size, height: size },
  );
}
