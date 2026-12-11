import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SponsorBanner } from "@/components/sponsor/sponsor-banner";
import { MagazineIndex } from "@/components/news/magazine/magazine-index";
import {
  allMagazineArticles,
  findMagazineCategory,
  isMagazineCategoryId,
  listMagazineArticles,
  type MagazineCategoryId,
} from "@/lib/news/magazine";
import {
  magazineDirectoryBreadcrumbSchema,
  magazineDirectoryCollectionSchema,
  magazineDirectoryMetadata,
} from "@/lib/news/magazine-seo";
import { buildSellerProductArticle } from "@/lib/news/seller-articles";
import { jsonLd } from "@/lib/seo/structured-data";
import { listLiveSellerProducts } from "@/lib/seller/service";

/** 디렉토리 화면의 메타데이터. 20개 디렉토리가 같은 함수를 쓴다. */
export function directoryMetadata(id: MagazineCategoryId): Metadata {
  return magazineDirectoryMetadata(id);
}

/**
 * `/news/ai` 같은 디렉토리 화면.
 *
 * - 주소는 magazine.ts의 디렉토리 id 20개를 받는다(`/news/ai` … `/news/life-rental`).
 * - `/news/[slug]` 라우트가 slug를 보고 디렉토리/글을 나눠 그린다. 기존 글 주소 30개는 그대로다.
 */
export async function MagazineDirectoryPage({ categoryId }: { categoryId: MagazineCategoryId }) {
  if (!isMagazineCategoryId(categoryId)) notFound();
  const category = findMagazineCategory(categoryId);
  const sellerArticles = (await listLiveSellerProducts(30))
    .map(buildSellerProductArticle)
    .filter((article) => article.category === categoryId);
  const articles = [...sellerArticles, ...listMagazineArticles(categoryId)];
  const latestDate =
    [...allMagazineArticles, ...sellerArticles].map((article) => article.publishedAt).sort((a, b) => b.localeCompare(a))[0] ??
    "2026-12-05";
  const collection = magazineDirectoryCollectionSchema(categoryId, articles);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: jsonLd(collection) }} type="application/ld+json" />
      <script
        dangerouslySetInnerHTML={{ __html: jsonLd(magazineDirectoryBreadcrumbSchema(category.id)) }}
        type="application/ld+json"
      />
      <MagazineIndex
        activeCategory={category.id}
        articles={articles}
        latestDate={latestDate}
        sponsor={<SponsorBanner slotId="news-top" />}
      />
    </>
  );
}
