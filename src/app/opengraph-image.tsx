import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";
import { markPath } from "@/lib/mark";

export const alt = `${profile.name}, ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const RAIL_INSET = 44;
const RAIL_COLOR = "rgba(255, 255, 255, 0.08)";
const TICK_COLOR = "rgba(255, 255, 255, 0.35)";

function CrosshairTick({ top, left }: { top: number; left: number }) {
  return (
    <div
      style={{
        position: "absolute",
        top: top - 8,
        left: left - 8,
        width: 17,
        height: 17,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 8,
          left: 0,
          width: 17,
          height: 1,
          background: TICK_COLOR,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 8,
          width: 1,
          height: 17,
          background: TICK_COLOR,
        }}
      />
    </div>
  );
}

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#06080d",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 64,
          position: "relative",
          color: "#f7f9fc",
          fontFamily: "sans-serif",
        }}
      >
        {/* Architectural 1px margin rails */}
        <div
          style={{
            position: "absolute",
            top: RAIL_INSET,
            left: 0,
            right: 0,
            height: 1,
            background: RAIL_COLOR,
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: RAIL_INSET,
            left: 0,
            right: 0,
            height: 1,
            background: RAIL_COLOR,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: RAIL_INSET,
            top: 0,
            bottom: 0,
            width: 1,
            background: RAIL_COLOR,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: RAIL_INSET,
            top: 0,
            bottom: 0,
            width: 1,
            background: RAIL_COLOR,
          }}
        />

        {/* Four crisp + crosshair corner ticks */}
        <CrosshairTick top={RAIL_INSET} left={RAIL_INSET} />
        <CrosshairTick top={RAIL_INSET} left={size.width - RAIL_INSET - 1} />
        <CrosshairTick top={size.height - RAIL_INSET - 1} left={RAIL_INSET} />
        <CrosshairTick
          top={size.height - RAIL_INSET - 1}
          left={size.width - RAIL_INSET - 1}
        />

        {/* Elevated dark card surface */}
        <div
          style={{
            width: "100%",
            height: "100%",
            background: "#0c1018",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: 20,
            padding: "48px 56px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Top brand anchor + live status pill */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div
              style={{
                width: 84,
                height: 84,
                background: "#2f4bff",
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="50" height="50" viewBox="0 0 64 64">
                <path fill="#f7f9fc" fillRule="evenodd" d={markPath} />
              </svg>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                background: "rgba(159, 240, 210, 0.08)",
                border: "1px solid rgba(159, 240, 210, 0.25)",
                borderRadius: 9999,
                padding: "10px 18px",
              }}
            >
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 9999,
                  background: "#9ff0d2",
                }}
              />
              <div
                style={{
                  marginLeft: 10,
                  fontSize: 15,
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

          {/* Main headline + compact role pill */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
            }}
          >
            <div
              style={{
                fontSize: 68,
                fontWeight: 800,
                color: "#f7f9fc",
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
              }}
            >
              {profile.name}
            </div>
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                marginTop: 22,
                background: "#2f4bff",
                color: "#f7f9fc",
                fontSize: 26,
                fontWeight: 600,
                letterSpacing: "-0.01em",
                borderRadius: 9999,
                padding: "10px 24px",
              }}
            >
              {profile.title}
            </div>
          </div>

          {/* Bottom colophon bar */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              borderTop: "1px solid rgba(255, 255, 255, 0.08)",
              paddingTop: 24,
            }}
          >
            <div
              style={{
                fontSize: 16,
                fontFamily: "monospace",
                letterSpacing: "0.1em",
                color: "rgba(247, 249, 252, 0.55)",
              }}
            >
              {`${profile.city.toUpperCase()}, IN`}
            </div>
            <div
              style={{
                fontSize: 16,
                fontFamily: "monospace",
                letterSpacing: "0.02em",
                color: "rgba(247, 249, 252, 0.78)",
              }}
            >
              {profile.domain}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
