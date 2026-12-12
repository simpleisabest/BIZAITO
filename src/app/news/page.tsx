import type { Metadata } from "next";

import { AffiliateRecommendation } from "@/components/affiliate/affiliate-recommendation";
import { AffiliwireRadar } from "@/components/affiliate/affiliwire-radar";
import { MagazineIndex } from "@/components/news/magazine/magazine-index";
import { SponsorBanner } from "@/components/sponsor/sponsor-banner";
import { allMagazineArticles, listMagazineArticles } from "@/lib/news/magazine";
import { magazineCollectionSchema } from "@/lib/news/magazine-seo";
import { buildSellerProductArticle } from "@/lib/news/seller-articles";
import { jsonLd } from "@/lib/seo/structured-data";
import { listLiveSellerProducts } from "@/lib/seller/service";

const pageDescription =
  "1인 사업자가 광고비를 아끼고, 연락처를 남기고, 팔리는 구조를 만드는 마케팅 스토리 매거진. AI·IT·마케팅·창업·생활 5개 그룹 20개 디렉토리를 실행 순서와 체크리스트로 정리합니다.";

const pageTitle = "비자이토 매거진 — AI·IT·마케팅·창업·생활 20개 디렉토리";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  keywords: [
    "비자이토 매거진",
    "AI 실무",
    "IT 도구",
    "마케팅·검색",
    "1인 창업",
    "정부 지원금",
    "퍼널",
    "전자책",
    "쇼핑몰",
  ],
  alternates: { canonical: "/news" },
  robots: { index: true, follow: true },
  openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }], 
    type: "website",
    title: pageTitle,
    description: pageDescription,
    url: "/news",
    siteName: "BIZAITO",
    locale: "ko_KR",
  },
};

export default async function NewsPage() {
  // 셀러가 등록한 상품도 '신상품' 글로 자동 발행되어 매거진 목록에 함께 뜹니다.
  const sellerArticles = (await listLiveSellerProducts(30)).map(buildSellerProductArticle);
  const articles = [...sellerArticles, ...listMagazineArticles(null)];
  const latestDate =
    [...allMagazineArticles, ...sellerArticles].map((article) => article.publishedAt).sort((a, b) => b.localeCompare(a))[0] ??
    "2026-12-05";
  const collection = magazineCollectionSchema(articles);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: jsonLd(collection) }} type="application/ld+json" />
      <MagazineIndex
        activeCategory={null}
        articles={articles}
        latestDate={latestDate}
        sponsor={<SponsorBanner slotId="news-top" />}
      />
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <AffiliateRecommendation heading="매거진을 실행으로 옮길 때 쓰는 도구" variant="magazine" />
          <AffiliwireRadar variant="magazine" />
        </div>
      </div>
    </>
  );
}
