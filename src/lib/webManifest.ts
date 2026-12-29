import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { siteDescription } from "@/lib/seo";

const anyIcon = (
  src: string,
  sizes: string,
): NonNullable<MetadataRoute.Manifest["icons"]>[number] => ({
  src,
  sizes,
  type: "image/png",
  purpose: "any",
});

const icons: MetadataRoute.Manifest["icons"] = [
  anyIcon("/icon", "32x32"),
  anyIcon("/apple-icon", "180x180"),
  anyIcon("/pwa-icon/192", "192x192"),
  { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "maskable" },
  anyIcon("/pwa-icon/512", "512x512"),
  { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
];

const shortcutIcon = [anyIcon("/pwa-icon/192", "192x192")];

/**
 * One installable app. Android long-press reads `shortcuts`.
 * iOS and Android do not accept a website into the system widget picker.
 */
export function siteManifest(kind: "site" | "glance"): MetadataRoute.Manifest {
  const glance = kind === "glance";
  return {
    id: glance ? "/widget" : "/",
    name: profile.name,
    short_name: profile.given,
    description: glance ? profile.availability : siteDescription,
    start_url: glance ? "/widget" : "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone"],
    background_color: "#f7f9fc",
    theme_color: "#f7f9fc",
    lang: "en",
    orientation: "any",
    launch_handler: { client_mode: "navigate-existing" },
    icons,
    shortcuts: [
      ...(glance
        ? []
        : [
            {
              name: "Widget",
              short_name: "Widget",
              description: profile.availability,
              url: "/widget",
              icons: shortcutIcon,
            },
          ]),
      {
        name: "Work",
        short_name: "Work",
        url: "/work",
        icons: shortcutIcon,
      },
      {
        name: "Contact",
        short_name: "Contact",
        url: "/contact",
        icons: shortcutIcon,
      },
    ],
  };
}
