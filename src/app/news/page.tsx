import type { Metadata } from "next";

import { MagazineIndex } from "@/components/news/magazine/magazine-index";
import { SponsorBanner } from "@/components/sponsor/sponsor-banner";
import { allMagazineArticles, findMagazineCategory, isMagazineCategoryId, listMagazineArticles, type MagazineCategoryId } from "@/lib/news/magazine";
import { magazineCollectionSchema } from "@/lib/news/magazine-seo";
import { buildSellerProductArticle } from "@/lib/news/seller-articles";
import { jsonLd } from "@/lib/seo/structured-data";
import { listLiveSellerProducts } from "@/lib/seller/service";

type NewsPageProps = {
  searchParams: Promise<{ category?: string | string[] }>;
};

const pageDescription =
  "1인 사업자가 광고비를 아끼고, 연락처를 남기고, 팔리는 구조를 만드는 마케팅 스토리 매거진. 퍼널·AI 자동화·쇼핑몰·전자책·1인 창업을 실제 실행 순서와 체크리스트로 정리합니다.";

function resolveCategory(value: string | string[] | undefined): MagazineCategoryId | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return isMagazineCategoryId(raw) ? raw : null;
}

export async function generateMetadata({ searchParams }: NewsPageProps): Promise<Metadata> {
  const category = resolveCategory((await searchParams).category);
  const categoryInfo = category ? findMagazineCategory(category) : null;
  const canonical = category ? `/news?category=${category}` : "/news";
  const title = categoryInfo ? `비자이토 매거진 · ${categoryInfo.label}` : "비자이토 매거진 — 마케팅 스토리 & AI 비즈니스";
  const description = categoryInfo
    ? `${categoryInfo.description}. 1인 사업자를 위한 ${categoryInfo.label} 실행 가이드를 순서·수치·체크리스트로 정리했습니다.`
    : pageDescription;
  return {
    title,
    description,
    keywords: ["비자이토 매거진", "마케팅 스토리", "1인 사업자 마케팅", "AI 자동화", "퍼널", "전자책", "쇼핑몰"],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      siteName: "BIZAITO",
    },
  };
}

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const category = resolveCategory((await searchParams).category);
  // 셀러가 등록한 상품도 '신상품' 글로 자동 발행되어 매거진 목록에 함께 뜹니다.
  const sellerArticles = (await listLiveSellerProducts(30)).map(buildSellerProductArticle);
  const sellerForCategory = category ? sellerArticles.filter((article) => article.category === category) : sellerArticles;
  const articles = [...sellerForCategory, ...listMagazineArticles(category)];
  const categoryInfo = category ? findMagazineCategory(category) : null;
  const latestDate = [...allMagazineArticles, ...sellerArticles]
    .map((article) => article.publishedAt)
    .sort((a, b) => b.localeCompare(a))[0] ?? "2026-12-05";
  const collection = magazineCollectionSchema(articles, {
    categoryLabel: categoryInfo?.label,
    url: category ? `https://bizaito.com/news?category=${category}` : undefined,
  });

  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: jsonLd(collection) }}
        type="application/ld+json"
      />
      <MagazineIndex
        activeCategory={category}
        articles={articles}
        latestDate={latestDate}
        sponsor={<SponsorBanner slotId="news-top" />}
      />
    </>
  );
}
