import type { MetadataRoute } from "next";
import { getSiteUrl, robotsDisallowedPrefixes } from "@/config/seo-indexability";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: [...robotsDisallowedPrefixes] }],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
