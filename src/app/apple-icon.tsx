import { ImageResponse } from "next/og";
import { markPath } from "@/lib/mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#2F4BFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="120" height="120" viewBox="0 0 64 64">
          <path fill="#FFFFFF" fillRule="evenodd" d={markPath} />
        </svg>
      </div>
    ),
    { ...size },
  );
}
