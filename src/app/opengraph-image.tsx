import { ImageResponse } from "next/og";
import { MANIFEST } from "@/data/content";

export const runtime = "edge";
export const alt = `${MANIFEST.profile.name} — ${MANIFEST.profile.role}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "space-between",
          backgroundColor: "#050505",
          padding: "80px",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {/* Top bar with Initials Badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              backgroundColor: "#0A0A0A",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              color: "#2997FF",
              fontSize: "24px",
              fontWeight: 600,
              fontFamily: "monospace",
            }}
          >
            {MANIFEST.profile.initials}
          </div>
          <div
            style={{
              color: "rgba(245, 245, 247, 0.60)",
              fontSize: "20px",
              fontFamily: "monospace",
            }}
          >
            {MANIFEST.profile.initials.toLowerCase()}.dev
          </div>
        </div>

        {/* Middle Main Info */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          <div
            style={{
              fontSize: "64px",
              fontWeight: 600,
              color: "#F5F5F7",
              letterSpacing: "-0.03em",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>{MANIFEST.profile.name}</span>
            <div
              style={{
                height: "4px",
                width: "140px",
                backgroundColor: "#2997FF",
                marginTop: "16px",
                borderRadius: "2px",
              }}
            />
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "rgba(245, 245, 247, 0.80)",
              fontWeight: 400,
            }}
          >
            {MANIFEST.profile.role} · Retrieval, Video Search & Agent Tooling
          </div>
        </div>

        {/* Bottom Metadata bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            paddingTop: "28px",
            color: "rgba(245, 245, 247, 0.45)",
            fontSize: "18px",
            fontFamily: "monospace",
          }}
        >
          <div>{MANIFEST.profile.location}</div>
          <div>{MANIFEST.profile.availability}</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
