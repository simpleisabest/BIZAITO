import type { MetadataRoute } from "next";

import { magazineSitemapEntries } from "../lib/news/magazine-seo";

const publicPaths = [
  "/",
  "/store",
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

const highPriorityPaths: ReadonlySet<string> = new Set(["/", "/store", "/seller", "/cloudtem", "/studio/ebook"]);

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bizaito.com";
  const pages: MetadataRoute.Sitemap = publicPaths.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === "/news" ? "daily" : "weekly",
    priority: path === "/" ? 1 : highPriorityPaths.has(path) ? 0.8 : 0.7,
  }));
  return [...pages, ...magazineSitemapEntries(siteUrl)];
}
