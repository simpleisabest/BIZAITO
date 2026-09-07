import type { MetadataRoute } from "next";
import { getIndexableRoutes, getSiteUrl } from "@/config/seo-indexability";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  return getIndexableRoutes().map((route) => ({
    url: `${siteUrl}${route.path}`,
    ...(route.lastModified ? { lastModified: route.lastModified } : {}),
  }));
}
