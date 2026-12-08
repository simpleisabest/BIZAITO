import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bizaito.com";
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/store",
          "/seller",
          "/news",
          "/tools",
          "/pro",
          "/academy",
          "/projects",
          "/data",
          "/contact",
          "/physical-ai",
          "/ai-sales",
        ],
        disallow: [
          "/command",
          "/admin",
          "/admin-preview",
          "/center-preview",
          "/challenge-preview",
          "/my",
          "/auth",
          "/login",
          "/signup",
          "/api",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
