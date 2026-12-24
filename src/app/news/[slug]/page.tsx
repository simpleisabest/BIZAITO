import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MagazineArticleView } from "@/components/news/magazine/magazine-article-view";
import { MagazineDirectoryPage, directoryMetadata } from "@/components/news/magazine/magazine-directory-page";
import {
  allMagazineArticles,
  findMagazineArticle,
  isMagazineCategoryId,
  magazineCategories,
  type MagazineArticle,
} from "@/lib/news/magazine";
import { buildSellerProductArticle } from "@/lib/news/seller-articles";
import {
  magazineArticleSchema,
  magazineArticleUrl,
  magazineBreadcrumbSchema,
  magazineFaqSchema,
  magazineHowToSchema,
  magazineServiceSchema,
} from "@/lib/news/magazine-seo";
import { jsonLd } from "@/lib/seo/structured-data";
import { findSellerProductSafe } from "@/lib/seller/service";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

/**
 * `/news/{slug}` 한 라우트가 두 가지를 겸한다.
 *
 * - `slug`가 20개 디렉토리 id(ai·it·marketing-*)면 → 디렉토리 화면
 * - 그 밖의 slug면 → 글 상세(정적 글 먼저, 없으면 셀러 상품의 '신상품' 자동 글)
 *
 * 디렉토리를 정적 세그먼트로 두지 않아 라우트 파일과 번들이 함께 늘지 않고,
 * 기존 글 주소(`/news/{slug}`)와 디렉토리 주소(`/news/{id}`)가 모두 그대로 유지된다.
 */
export function generateStaticParams() {
  return [
    ...magazineCategories.map((category) => ({ slug: category.id })),
    ...allMagazineArticles.map((article) => ({ slug: article.slug })),
  ];
}

async function resolveArticle(slug: string): Promise<MagazineArticle | undefined> {
  const staticArticle = findMagazineArticle(slug);
  if (staticArticle) return staticArticle;
  const product = await findSellerProductSafe(slug);
  if (!product || product.status !== "live") return undefined;
  return buildSellerProductArticle(product);
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  if (isMagazineCategoryId(slug)) return directoryMetadata(slug);
  const article = await resolveArticle(slug);
  if (!article) return { title: "글을 찾을 수 없습니다", robots: { index: false, follow: false } };
  const url = magazineArticleUrl(article);
  return {
    title: article.title,
    description: article.subtitle,
    keywords: [...article.keywords],
    alternates: { canonical: `/news/${article.slug}` },
    robots: { index: true, follow: true },
    openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }], 
      type: "article",
      title: article.title,
      description: article.subtitle,
      url,
      siteName: "BIZAITO",
      locale: "ko_KR",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.author],
      tags: [...article.keywords],
    },
    twitter: {
      card: "summary",
      title: article.title,
      description: article.subtitle,
    },
  };
}

export default async function MagazineArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;

  if (isMagazineCategoryId(slug)) {
    return <MagazineDirectoryPage categoryId={slug} />;
  }

  const article = await resolveArticle(slug);
  if (!article) notFound();

  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: jsonLd(magazineArticleSchema(article)) }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: jsonLd(magazineBreadcrumbSchema(article)) }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: jsonLd(magazineFaqSchema(article)) }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: jsonLd(magazineHowToSchema(article)) }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: jsonLd(magazineServiceSchema()) }}
        type="application/ld+json"
      />
      <MagazineArticleView article={article} />
    </>
  );
}
