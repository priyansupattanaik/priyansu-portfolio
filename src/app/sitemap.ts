import type { MetadataRoute } from "next";
import { caseStudyList } from "@/content/caseStudies";
import { profile } from "@/content/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = `https://${profile.domain}`;
  const lastModified = new Date();
  return [
    { url: origin, lastModified, changeFrequency: "monthly", priority: 1 },
    ...caseStudyList.map((study) => ({
      url: `${origin}/work/${study.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
