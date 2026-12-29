import type { MetadataRoute } from "next";
import { siteManifest } from "@/lib/webManifest";

export default function manifest(): MetadataRoute.Manifest {
  return siteManifest("site");
}
