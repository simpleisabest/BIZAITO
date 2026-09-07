import type { Metadata } from "next";
import Link from "next/link";

import { ArticleAdSlot } from "@/components/news/article-ad-slot";
import { breadcrumbSchema, jsonLd, newsArticleSchema } from "@/lib/seo/structured-data";
import type { NewsArticleContract } from "@/lib/seo/contracts";

const article: NewsArticleContract = {
  articleId: "demo-physical-ai-001", slug: "physical-ai-foundation", headline: "Physical AI를 이해하는 BIZAITO의 출발점", summary: "로보틱스와 엣지 AI를 포함한 Physical AI의 개념과 BIZAITO의 탐색 방향을 정리한 데모 아티클입니다.", title: "Physical AI를 이해하는 BIZAITO의 출발점", description: "Physical AI 개념과 BIZAITO 탐색 방향을 정리한 데모 아티클입니다.", category: "PHYSICAL AI", tags: ["Physical AI", "Edge AI"], sources: [], factCheckStatus: "VERIFIED", contentStatus: "PUBLISHED", primaryTopic: "Physical AI", primaryKeyword: "Physical AI", secondaryTopics: ["Robotics", "Edge AI"], searchIntent: "INFORMATIONAL", targetAudience: "AI 비즈니스 탐색자", contentType: "NEWS", canonicalUrl: "https://www.bizaito.com/news/physical-ai-foundation", author: "BIZAITO Editorial", reviewer: "BIZAITO Editor", publishedAt: "2026-08-30T00:00:00.000Z", updatedAt: "2026-08-30T00:00:00.000Z", reviewedAt: "2026-08-30T00:00:00.000Z", relatedEntities: ["BIZAITO", "PHYSICAL AI"], relatedArticles: [], featuredImage: null, imageAlt: null,
};

export function generateStaticParams() { return [{ slug: article.slug }]; }
export async function generateMetadata(): Promise<Metadata> { return { title: article.headline, description: article.summary, alternates: { canonical: `/news/${article.slug}` }, openGraph: { type: "article", title: article.headline, description: article.summary, publishedTime: article.publishedAt ?? undefined, modifiedTime: article.updatedAt ?? undefined, authors: [article.author] } }; }

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== article.slug) return <main className="mx-auto max-w-3xl px-4 py-16"><h1 className="text-2xl font-bold">기사를 찾을 수 없습니다.</h1><Link href="/news" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-bold text-white">NEWS로 돌아가기</Link></main>;
  const breadcrumb = breadcrumbSchema([{ name: "BIZAITO", url: "https://www.bizaito.com/" }, { name: "NEWS", url: "https://www.bizaito.com/news" }, { name: article.headline, url: article.canonicalUrl }]);
  return <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(newsArticleSchema(article)) }} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumb) }} /><article><div className="flex flex-wrap gap-2 text-xs font-bold"><span className="rounded-full bg-violet-100 px-3 py-1.5 text-violet-700">{article.category}</span><span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-500">EDITORIAL · DEMO</span></div><h1 className="mt-5 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{article.headline}</h1><p className="mt-4 text-base leading-7 text-slate-600">{article.summary}</p><ArticleAdSlot slot="ARTICLE_AFTER_INTRO" contentStatus={article.contentStatus} contentType={article.contentType} isPreview /></article><div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500"><span>작성 {article.author}</span><span>검수 {article.reviewer}</span><span>발행 2026.08.30</span><span>수정 2026.08.30</span></div><div className="mt-10 space-y-5 text-[15px] leading-8 text-slate-700"><p>Physical AI는 디지털 모델이 물리 환경을 인식하고 행동으로 연결하는 기술 영역입니다. 로보틱스, 센서, 엣지 컴퓨팅, 산업 자동화가 하나의 운영 맥락에서 만납니다.</p><h2 className="pt-3 text-xl font-black text-slate-950">BIZAITO의 탐색 방향</h2><p>BIZAITO는 관련 기술과 비즈니스 사례를 확인할 수 있는 허브를 준비하고 있습니다. 이 페이지는 검색 구조와 편집 검수 흐름을 확인하기 위한 데모 콘텐츠입니다.</p></div><Link href="/news" className="mt-10 inline-flex min-h-11 items-center rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700">NEWS 목록</Link></main>;
}
