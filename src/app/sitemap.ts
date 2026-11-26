import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

const lastModified = new Date("2026-11-26T04:59:38+05:30");

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = `https://${profile.domain}`;
  return [
    { url: origin, lastModified, changeFrequency: "monthly", priority: 1 },
    ...projects
      .filter((item) => item.caseStudy)
      .map((item) => ({
        url: `${origin}/work/${item.slug}`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
  ];
}
