import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { magazineDirectorySitemapEntries, magazineSitemapEntries } from "../lib/news/magazine-seo";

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
  "/timer",
  "/chongmunim",
  "/chongmunim/series",
  "/chongmunim/pricing",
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
  /**
   * 2026-12-20: `seo.bizaito.com`(무료 홈페이지 진단)의 사이트맵은 자기 주소만 밝힌다.
   * 예전에는 www.bizaito.com 사이트맵을 그대로 돌려 주어 이 호스트의 사이트맵이
   * 다른 도메인 주소 200여 개를 가리켰다. 이 호스트의 정본 화면은 루트 하나다.
   */
  const headerList = await headers();
  const host = (headerList.get("x-bizaito-host") ?? "").toLowerCase();
  if (host === "seo.bizaito.com") {
    return [
      {
        url: "https://seo.bizaito.com/",
        changeFrequency: "weekly" as const,
        priority: 1,
      },
    ];
  }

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
    ...(await sellerSitemapEntries(siteUrl)),
  ];
}
