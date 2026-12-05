import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MagazineArticleView } from "@/components/news/magazine/magazine-article-view";
import { allMagazineArticles, findMagazineArticle } from "@/lib/news/magazine";
import {
  magazineArticleSchema,
  magazineArticleUrl,
  magazineBreadcrumbSchema,
  magazineFaqSchema,
} from "@/lib/news/magazine-seo";
import { jsonLd } from "@/lib/seo/structured-data";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return allMagazineArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = findMagazineArticle(slug);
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
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.subtitle,
    },
  };
}

export default async function MagazineArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = findMagazineArticle(slug);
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
