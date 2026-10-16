import { MetadataRoute } from "next";
import { MANIFEST } from "@/data/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: MANIFEST.profile.siteUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
