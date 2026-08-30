import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bizaito.com";
  return { rules: [{ userAgent: "*", allow: ["/", "/news", "/physical-ai", "/data", "/pro", "/tools", "/academy", "/projects", "/market", "/ai-sales"], disallow: ["/admin", "/admin-preview", "/center-preview", "/challenge-preview", "/my", "/auth", "/login", "/signup", "/api"] }], sitemap: `${siteUrl}/sitemap.xml`, host: siteUrl };
}
