import type { MetadataRoute } from "next";

import { magazineDirectorySitemapEntries, magazineSitemapEntries } from "../lib/news/magazine-seo";
import { curatedTools } from "../config/store-curated";

const publicPaths = [
  "/",
  "/store",
  "/seller",
  "/cloudtem/trial",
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
  "/terms",
  "/privacy",
  "/sponsor",
  "/sponsor/first-ad-reward",
  "/physical-ai",
  "/ai-sales",
  "/salesman365",
  "/autorevenue",
  "/enterprise",
  "/seo-audit",
] as const;

const highPriorityPaths: ReadonlySet<string> = new Set(["/", "/store", "/seller", "/cloudtem/trial", "/studio/ebook", "/salesman365", "/autorevenue", "/seo-audit"]);

/** 셀러가 등록한 상품의 상세·신상품 글도 사이트맵에 자동으로 들어간다. */
async function sellerSitemapEntries(siteUrl: string): Promise<MetadataRoute.Sitemap> {
  try {
    const { listLiveSellerProducts } = await import("../lib/seller/service");
    const products = await listLiveSellerProducts(100);
    return products.flatMap((product) => [
      {
        url: `${siteUrl}/store/${product.slug}`,
        lastModified: product.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      },
      {
        url: `${siteUrl}/news/${product.slug}`,
        lastModified: product.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.65,
      },
    ]);
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bizaito.com";
  const pages: MetadataRoute.Sitemap = publicPaths.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === "/news" ? "daily" : "weekly",
    priority: path === "/" ? 1 : highPriorityPaths.has(path) ? 0.8 : 0.7,
  }));
  return [
    ...pages,
    ...magazineDirectorySitemapEntries(siteUrl),
    ...magazineSitemapEntries(siteUrl),
    // 해외 AI·업무툴 한국어 큐레이션 상세(2026-12-17)
    ...curatedTools.map((tool) => ({
      url: `${siteUrl}/store/${tool.slug}`,
      lastModified: tool.verifiedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...(await sellerSitemapEntries(siteUrl)),
  ];
}
