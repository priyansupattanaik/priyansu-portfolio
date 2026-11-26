import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { siteDescription } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: profile.name,
    short_name: profile.given,
    description: siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#e9edf3",
    theme_color: "#e9edf3",
    lang: "en",
    icons: [
      { src: "/icon", sizes: "32x32", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
