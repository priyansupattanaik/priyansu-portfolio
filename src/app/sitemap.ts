import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = `https://${profile.domain}`;
  const lastModified = new Date();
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
