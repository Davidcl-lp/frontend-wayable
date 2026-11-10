import type { MetadataRoute } from "next";
import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { indexableRoutes } from "./_seo/publicRoutes";

export default function sitemap(): MetadataRoute.Sitemap {
  return indexableRoutes.map(({ path, priority }) => ({
    url: new URL(path, publicEnvironment.siteUrl).toString(),
    changeFrequency: "weekly",
    priority,
  }));
}
