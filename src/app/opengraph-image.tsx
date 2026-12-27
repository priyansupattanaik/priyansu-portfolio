import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";
import { markPath } from "@/lib/mark";

export const alt = `${profile.name}, ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#05070c",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          position: "relative",
          color: "#f7f9fc",
          fontFamily: "sans-serif",
          overflow: "hidden",
        }}
      >
        {/* Overhead-right Royal Cobalt + Ice radial light pool */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(ellipse 60% 56% at 82% 14%, rgba(47, 75, 255, 0.34) 0%, rgba(168, 220, 255, 0.14) 40%, rgba(5, 7, 12, 0) 76%)",
          }}
        />

        {/* Subtle 48px architectural grid */}
        <svg
          width="1200"
          height="630"
          viewBox="0 0 1200 630"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
          }}
        >
          <defs>
            <pattern id="og-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="rgba(226, 236, 255, 0.065)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="1200" height="630" fill="url(#og-grid)" />
        </svg>

        {/* Top bar: brand mark + AI Engineer Cobalt pill + availability */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                background: "#2f4bff",
                borderRadius: 14,
                border: "1px solid rgba(255, 255, 255, 0.22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="38" height="38" viewBox="0 0 64 64">
                <path fill="#f7f9fc" fillRule="evenodd" d={markPath} />
              </svg>
            </div>
            <div
              style={{
                marginLeft: 18,
                background: "#2f4bff",
                border: "1px solid rgba(168, 220, 255, 0.32)",
                color: "#ffffff",
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "-0.01em",
                borderRadius: 9999,
                padding: "10px 22px",
                display: "flex",
                alignItems: "center",
              }}
            >
              {profile.title}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              background: "rgba(159, 240, 210, 0.09)",
              border: "1px solid rgba(159, 240, 210, 0.28)",
              borderRadius: 9999,
              padding: "9px 18px",
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: 9999,
                background: "#9ff0d2",
              }}
            />
            <div
              style={{
                marginLeft: 10,
                fontSize: 14,
                fontFamily: "monospace",
                fontWeight: 600,
                letterSpacing: "0.08em",
                color: "#9ff0d2",
              }}
            >
              {profile.availability.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Center: bold display title + studio subtitle */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            position: "relative",
            maxWidth: 980,
          }}
        >
          <div
            style={{
              fontSize: 78,
              fontWeight: 800,
              color: "#f7f9fc",
              lineHeight: 1.02,
              letterSpacing: "-0.035em",
            }}
          >
            {profile.name}
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 28,
              fontWeight: 400,
              color: "rgba(226, 236, 255, 0.78)",
              lineHeight: 1.38,
              letterSpacing: "-0.01em",
            }}
          >
            Multi-agent workspaces, evidence-grounded VideoRAG, and developer security tools.
          </div>
        </div>

        {/* Bottom mono footer */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderTop: "1px solid rgba(226, 236, 255, 0.12)",
            paddingTop: 22,
            position: "relative",
          }}
        >
          <div
            style={{
              fontSize: 17,
              fontFamily: "monospace",
              letterSpacing: "0.06em",
              color: "rgba(226, 236, 255, 0.56)",
            }}
          >
            {`${profile.city.toUpperCase()}, IN`}
          </div>
          <div
            style={{
              fontSize: 18,
              fontFamily: "monospace",
              letterSpacing: "0.02em",
              color: "#a8dcff",
            }}
          >
            {profile.domain}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
