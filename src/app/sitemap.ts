import type { MetadataRoute } from "next";

const publicPaths = ["/", "/news", "/physical-ai", "/data", "/pro", "/tools", "/academy", "/projects", "/market", "/ai-sales"] as const;
export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bizaito.com";
  return publicPaths.map((path) => ({ url: `${siteUrl}${path}`, changeFrequency: path === "/news" ? "daily" : "weekly", priority: path === "/" ? 1 : 0.7 }));
}
