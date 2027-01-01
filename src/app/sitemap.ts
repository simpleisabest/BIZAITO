import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { allMagazineArticles } from "../lib/news/magazine";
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

/**
 * 2027-01-01 네이버 서치어드바이저 점검 — 공개 화면 28곳의 마지막 실제 수정일.
 * 각 화면 소스(라우트 파일·그 화면 전용 설정)가 마지막으로 바뀐 커밋 날짜다.
 * 빌드 시각으로 전 페이지를 덮지 않는다(신선도 신호가 무의미해지지 않게).
 * `/news` 는 아래에서 최신 매거진 글의 updatedAt 으로 채운다.
 */
const publicPathLastModified: Readonly<Record<string, string>> = {
  "/": "2026-12-29",
  "/store": "2026-12-25",
  "/seller": "2026-12-25",
  "/cloudtem/trial": "2026-12-23",
  "/studio": "2026-12-19",
  "/studio/ebook": "2026-12-19",
  "/affiliate": "2026-12-25",
  "/tools": "2026-12-12",
  "/pro": "2026-12-06",
  "/academy": "2026-12-06",
  "/projects": "2026-12-06",
  "/data": "2026-12-15",
  "/contact": "2026-12-19",
  "/faq": "2026-12-19",
  "/terms": "2026-12-19",
  "/privacy": "2026-12-20",
  "/sponsor": "2026-12-10",
  "/sponsor/first-ad-reward": "2026-12-10",
  "/physical-ai": "2026-12-06",
  "/ai-sales": "2026-12-06",
  "/salesman365": "2026-12-19",
  "/autorevenue": "2026-12-20",
  "/enterprise": "2026-12-19",
  "/seo-audit": "2026-12-24",
  "/timer": "2027-01-01",
  "/chongmunim": "2027-01-01",
  "/chongmunim/series": "2027-01-01",
  "/chongmunim/pricing": "2027-01-01",
};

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
  /* `/news` 목록의 마지막 실제 수정일 = 가장 최근에 고친 매거진 글의 updatedAt. */
  const latestNewsUpdatedAt = allMagazineArticles.reduce(
    (latest, article) => (article.updatedAt > latest ? article.updatedAt : latest),
    "",
  );
  const pages: MetadataRoute.Sitemap = publicPaths.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: path === "/news" && latestNewsUpdatedAt ? latestNewsUpdatedAt : publicPathLastModified[path],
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
