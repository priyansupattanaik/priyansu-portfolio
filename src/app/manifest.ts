import { MetadataRoute } from "next";
import { MANIFEST } from "@/data/content";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${MANIFEST.profile.name} — ${MANIFEST.profile.role}`,
    short_name: `${MANIFEST.profile.initials}.dev`,
    description: MANIFEST.profile.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#050505",
    theme_color: "#050505",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
