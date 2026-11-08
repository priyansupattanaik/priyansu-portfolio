import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = `https://${profile.domain}`;
  return [
    { url: `${origin}/`, changeFrequency: "monthly", priority: 1 },
    ...projects
      .filter((item) => item.caseStudy)
      .map((item) => ({ url: `${origin}/work/${item.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
