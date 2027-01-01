import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { profile } from "@/content/profile";
import { markPath } from "@/lib/mark";

export const alt = `${profile.name}, ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [bricolageBold, bricolageExtraBold, monoRegular, monoMedium, portraitPng] =
    await Promise.all([
      fs.readFile(new URL("./fonts/BricolageGrotesque-Bold.ttf", import.meta.url)),
      fs.readFile(new URL("./fonts/BricolageGrotesque-ExtraBold.ttf", import.meta.url)),
      fs.readFile(new URL("./fonts/JetBrainsMono-Regular.ttf", import.meta.url)),
      fs.readFile(new URL("./fonts/JetBrainsMono-Medium.ttf", import.meta.url)),
      sharp(path.resolve(process.cwd(), "public", "priyansu.webp"))
        .resize(240, 298, { fit: "cover", position: "top" })
        .grayscale()
        .png({ compressionLevel: 9 })
        .toBuffer(),
    ]);

  const portraitSrc = `data:image/png;base64,${portraitPng.toString("base64")}`;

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
          padding: "48px 56px",
          position: "relative",
          color: "#f7f9fc",
          fontFamily: '"Bricolage Grotesque", sans-serif',
          overflow: "hidden",
        }}
      >
        {/* Overhead-right Royal Cobalt + Ice radial light pool */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(ellipse 60% 56% at 82% 14%, rgba(47, 75, 255, 0.36) 0%, rgba(168, 220, 255, 0.14) 40%, rgba(5, 7, 12, 0) 76%)",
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
                width: 58,
                height: 58,
                background: "#2f4bff",
                borderRadius: 14,
                border: "1px solid rgba(255, 255, 255, 0.22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="34" height="34" viewBox="0 0 64 64">
                <path fill="#f7f9fc" fillRule="evenodd" d={markPath} />
              </svg>
            </div>
            <div
              style={{
                marginLeft: 16,
                background: "#2f4bff",
                border: "1px solid rgba(168, 220, 255, 0.32)",
                color: "#ffffff",
                fontSize: 21,
                fontWeight: 700,
                letterSpacing: "-0.01em",
                borderRadius: 9999,
                padding: "9px 22px",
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
              padding: "8px 18px",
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
                fontSize: 13,
                fontFamily: '"JetBrains Mono", monospace',
                fontWeight: 500,
                letterSpacing: "0.08em",
                color: "#9ff0d2",
              }}
            >
              {profile.availability.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Center row: Left headline + Right ID Badge Card Preview */}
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
              flexDirection: "column",
              alignItems: "flex-start",
              maxWidth: 740,
            }}
          >
            <div
              style={{
                fontSize: 74,
                fontWeight: 800,
                color: "#f7f9fc",
                lineHeight: 1.0,
                letterSpacing: "-0.035em",
              }}
            >
              {profile.name}
            </div>
            <div
              style={{
                marginTop: 20,
                fontSize: 25,
                fontWeight: 700,
                color: "rgba(226, 236, 255, 0.8)",
                lineHeight: 1.38,
                letterSpacing: "-0.015em",
              }}
            >
              {profile.specialty}
            </div>
          </div>

          {/* Right-side ID badge card preview */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 268,
              background: "#111726",
              border: "1px solid rgba(226, 236, 255, 0.18)",
              borderRadius: 20,
              padding: 16,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontFamily: '"JetBrains Mono", monospace',
                  fontWeight: 500,
                  color: "rgba(226, 236, 255, 0.56)",
                  letterSpacing: "0.08em",
                }}
              >
                ID: PP-9402-ML
              </div>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 9999,
                  background: "#2f4bff",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                width: 234,
                height: 244,
                borderRadius: 12,
                overflow: "hidden",
                border: "1px solid rgba(226, 236, 255, 0.16)",
                background: "#0a0e17",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={portraitSrc}
                alt={profile.name}
                width={234}
                height={290}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "50% 20%",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 12,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontFamily: '"JetBrains Mono", monospace',
                  fontWeight: 500,
                  color: "#eef2fb",
                  letterSpacing: "0.04em",
                }}
              >
                LEVEL 01 // R&D
              </div>
              <div
                style={{
                  fontSize: 11,
                  fontFamily: '"JetBrains Mono", monospace',
                  fontWeight: 400,
                  color: "#a8dcff",
                }}
              >
                CR80
              </div>
            </div>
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
            paddingTop: 18,
            position: "relative",
          }}
        >
          <div
            style={{
              fontSize: 16,
              fontFamily: '"JetBrains Mono", monospace',
              fontWeight: 400,
              letterSpacing: "0.06em",
              color: "rgba(226, 236, 255, 0.56)",
            }}
          >
            {`${profile.city.toUpperCase()}, IN`}
          </div>
          <div
            style={{
              fontSize: 17,
              fontFamily: '"JetBrains Mono", monospace',
              fontWeight: 500,
              letterSpacing: "0.02em",
              color: "#a8dcff",
            }}
          >
            {profile.domain}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Bricolage Grotesque",
          data: bricolageBold,
          weight: 700,
          style: "normal",
        },
        {
          name: "Bricolage Grotesque",
          data: bricolageExtraBold,
          weight: 800,
          style: "normal",
        },
        {
          name: "JetBrains Mono",
          data: monoRegular,
          weight: 400,
          style: "normal",
        },
        {
          name: "JetBrains Mono",
          data: monoMedium,
          weight: 500,
          style: "normal",
        },
      ],
    },
  );
}
