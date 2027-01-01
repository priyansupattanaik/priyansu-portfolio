import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { sectionIds } from "@/lib/sections";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = `https://${profile.domain}`;
  const lastModified = new Date();
  return [
    { url: origin, lastModified, changeFrequency: "monthly", priority: 1 },
    ...sectionIds.map((id) => ({
      url: `${origin}/${id}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
