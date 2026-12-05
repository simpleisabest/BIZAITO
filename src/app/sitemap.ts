import type { MetadataRoute } from "next";

const publicPaths = [
  "/",
  "/market",
  "/seller",
  "/cloudtem",
  "/studio",
  "/studio/ebook",
  "/affiliate",
  "/news",
  "/tools",
  "/pro",
  "/academy",
  "/projects",
  "/data",
  "/contact",
  "/faq",
  "/sponsor",
  "/physical-ai",
  "/ai-sales",
] as const;

const highPriorityPaths: ReadonlySet<string> = new Set(["/", "/market", "/seller", "/cloudtem", "/studio/ebook"]);

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bizaito.com";
  return publicPaths.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === "/news" ? "daily" : "weekly",
    priority: path === "/" ? 1 : highPriorityPaths.has(path) ? 0.8 : 0.7,
  }));
}
