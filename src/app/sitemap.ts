import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = `https://${profile.domain}`;
  const lastModified = new Date();
  return [{ url: origin, lastModified, changeFrequency: "monthly", priority: 1 }];
}
