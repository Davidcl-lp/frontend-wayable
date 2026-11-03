import type { MetadataRoute } from "next";
import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { privateRoutePrefixes } from "./_seo/publicRoutes";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [...privateRoutePrefixes],
    },
    sitemap: `${publicEnvironment.siteUrl}/sitemap.xml`,
    host: publicEnvironment.siteUrl,
  };
}
