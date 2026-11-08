import { ImageResponse } from "next/og";
import { markPath } from "@/lib/mark";

export const alt = "Priyansu Pattanaik, AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#E9EDF3", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", width: 920, height: 420, background: "#FFFFFF", border: "2px solid #0B0D12", borderRadius: 24, padding: 48, alignItems: "center" }}>
          <div style={{ width: 160, height: 160, background: "#2F4BFF", border: "2px solid #0B0D12", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="96" height="96" viewBox="0 0 64 64">
              <path fill="#FFFFFF" fillRule="evenodd" d={markPath} />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 48 }}>
            <div style={{ fontSize: 72, fontWeight: 800, color: "#0B0D12", lineHeight: 1 }}>Priyansu Pattanaik</div>
            <div style={{ fontSize: 32, color: "#FFFFFF", background: "#2F4BFF", border: "2px solid #0B0D12", borderRadius: 9999, padding: "8px 16px", marginTop: 24 }}>AI Engineer</div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
