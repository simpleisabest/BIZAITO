import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MagazineArticleView } from "@/components/news/magazine/magazine-article-view";
import { allMagazineArticles, findMagazineArticle, type MagazineArticle } from "@/lib/news/magazine";
import { buildSellerProductArticle } from "@/lib/news/seller-articles";
import {
  magazineArticleSchema,
  magazineArticleUrl,
  magazineBreadcrumbSchema,
  magazineFaqSchema,
} from "@/lib/news/magazine-seo";
import { jsonLd } from "@/lib/seo/structured-data";
import { findSellerProductSafe } from "@/lib/seller/service";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return allMagazineArticles.map((article) => ({ slug: article.slug }));
}

/**
 * 글 조회 — 정적 매거진 글을 먼저 찾고, 없으면 셀러가 등록한 상품의
 * '신상품' 자동 글을 만든다. (상품을 등록하면 /news 글이 자동 발행)
 */
async function resolveArticle(slug: string): Promise<MagazineArticle | undefined> {
  const staticArticle = findMagazineArticle(slug);
  if (staticArticle) return staticArticle;
  const product = await findSellerProductSafe(slug);
  if (!product || product.status !== "live") return undefined;
  return buildSellerProductArticle(product);
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await resolveArticle(slug);
  if (!article) return { title: "글을 찾을 수 없습니다", robots: { index: false, follow: false } };
  const url = magazineArticleUrl(article);
  return {
    title: article.title,
    description: article.subtitle,
    keywords: [...article.keywords],
    alternates: { canonical: `/news/${article.slug}` },
    robots: { index: true, follow: true },
    openGraph: {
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
      ...(article.thumbnail ? { images: [{ url: article.thumbnail.src, alt: article.thumbnail.alt }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.subtitle,
      ...(article.thumbnail ? { images: [article.thumbnail.src] } : {}),
    },
  };
}

export default async function MagazineArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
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
      <MagazineArticleView article={article} />
    </>
  );
}
