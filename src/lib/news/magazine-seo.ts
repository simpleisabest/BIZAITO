/**
 * BIZAITO 매거진 구조화 데이터(JSON-LD).
 *
 * 화면에 보이는 데이터와 같은 객체에서 만든다. (Article · BreadcrumbList · FAQPage)
 * 화면에 없는 FAQ나 목차를 코드에만 추가하지 않는다.
 */
import type { Metadata } from "next";

import {
  allMagazineArticles,
  findMagazineCategory,
  magazineAuthor,
  magazineCategories,
  magazineDirectoryPath,
  magazinePath,
  type MagazineArticle,
  type MagazineCategoryId,
} from "./magazine";

/**
 * 사이트 기준 URL. canonical·sitemap과 같은 값이 되도록 NEXT_PUBLIC_SITE_URL을 따른다.
 * (운영: https://www.bizaito.com, 미설정 시 https://bizaito.com)
 */
export const magazineSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bizaito.com";

export type JsonLdValue = Readonly<Record<string, unknown>>;

function absoluteUrl(path: string, siteUrl: string) {
  return `${siteUrl}${path}`;
}

/** 글의 대표 URL. canonical·og:url·schema가 모두 이 값을 쓴다. */
export function magazineArticleUrl(article: MagazineArticle, siteUrl = magazineSiteUrl) {
  return absoluteUrl(magazinePath(article.slug), siteUrl);
}

export function magazineArticleSchema(
  article: MagazineArticle,
  siteUrl = magazineSiteUrl,
): JsonLdValue {
  const category = findMagazineCategory(article.category);
  const url = magazineArticleUrl(article, siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: article.title,
    description: article.subtitle,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    inLanguage: "ko-KR",
    articleSection: category.label,
    ...(article.thumbnail ? { image: [absoluteUrl(article.thumbnail.src, siteUrl)] } : {}),
    keywords: article.keywords.join(", "),
    author: {
      "@type": "Person",
      name: article.author,
      jobTitle: magazineAuthor.role,
    },
    publisher: {
      "@type": "Organization",
      name: "비자이토(BIZAITO)",
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/bizaito-logo-transparent.png`,
      },
    },
    isAccessibleForFree: true,
  };
}

/** 화면의 빵구름(홈 > 매거진 > 디렉토리 > 글)과 같은 순서·시작 URL. */
export function magazineBreadcrumbSchema(
  article: MagazineArticle,
  siteUrl = magazineSiteUrl,
): JsonLdValue {
  const category = findMagazineCategory(article.category);
  const items = [
    { name: "홈", url: `${siteUrl}/` },
    { name: "매거진", url: `${siteUrl}/news` },
    {
      name: category.label,
      url: absoluteUrl(magazineDirectoryPath(category.id), siteUrl),
    },
    { name: article.title, url: magazineArticleUrl(article, siteUrl) },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** 화면에 보이는 FAQ와 글자까지 같은 항목만 넣는다. */
export function magazineFaqSchema(article: MagazineArticle): JsonLdValue {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: article.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** 글을 오늘 하나로 바꾸는 3단계 — 화면 블록과 HowTo 구조화 데이터가 같은 문장을 쓴다. */
export const MAGAZINE_ACTION_STEPS = [
  {
    name: "내 사업에 해당하는지 확인",
    text: "글 맨 위 '이 글의 결론 3줄'과 자주 묻는 질문을 먼저 읽고, 지금 내 업무에 해당하는지 확인합니다.",
  },
  {
    name: "오늘 바꿀 한 가지 고르기",
    text: "본문에서 오늘 바로 바꿀 수 있는 한 가지를 고릅니다. 여러 개를 한꺼번에 바꾸지 않습니다.",
  },
  {
    name: "적용하고 결과 확인",
    text: "바꾼 뒤 손님의 문의·검색 노출·걸리는 시간이 달라졌는지 확인하고, 다음 글에서 이어 갑니다.",
  },
] as const;

/** 글 하단 '오늘 하나로 바꾸는 3단계' 블록과 같은 문장의 HowTo. */
export function magazineHowToSchema(article: MagazineArticle, siteUrl = magazineSiteUrl): JsonLdValue {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `${article.title} — 오늘 하나로 바꾸는 3단계`,
    description: article.excerpt,
    inLanguage: "ko-KR",
    step: MAGAZINE_ACTION_STEPS.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };
}

/** 비자이토 서비스 구조화 데이터 — 1인 사업자용 수익형 블로그·홈페이지 제작과 자동 발행. */
export function magazineServiceSchema(siteUrl = magazineSiteUrl): JsonLdValue {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "비자이토(BIZAITO) 수익형 블로그 제작·자동 발행",
    serviceType: "수익형 블로그·홈페이지 제작과 매일 자동 발행",
    description:
      "비자이토는 1인 사업자·소상공인을 위한 수익형 블로그와 홈페이지를 제작하고, 매일 자동으로 글을 발행하는 서비스입니다.",
    url: siteUrl,
    provider: { "@type": "Organization", name: "비자이토(BIZAITO)", url: siteUrl },
    areaServed: "KR",
  };
}

/** 목록 화면용. 지금 보이는 글 목록 그대로 ItemList를 만든다. */
export function magazineCollectionSchema(
  articles: readonly MagazineArticle[],
  options: Readonly<{ categoryLabel?: string; url?: string }> = {},
  siteUrl = magazineSiteUrl,
): JsonLdValue {
  const url = options.url ?? `${siteUrl}/news`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name: options.categoryLabel
      ? `비자이토 매거진 · ${options.categoryLabel}`
      : "비자이토 매거진 · 마케팅 스토리 & AI 비즈니스",
    inLanguage: "ko-KR",
    isPartOf: { "@type": "WebSite", name: "BIZAITO", url: siteUrl },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: article.title,
        url: magazineArticleUrl(article, siteUrl),
      })),
    },
  };
}

/** 카테고리 칩에 쓰는 이름/설명을 한 곳에서 꺼낸다. */
export function magazineCategoryOptions() {
  return magazineCategories.map((category) => ({
    id: category.id,
    label: category.label,
    shortLabel: category.shortLabel,
    description: category.description,
  }));
}

/**
 * sitemap.xml에 넣을 매거진 글 목록. (/news/[slug] 전부)
 * app/sitemap.ts가 이 함수만 호출하므로, 글을 추가하면 사이트맵도 자동으로 늘어난다.
 */
export function magazineSitemapEntries(siteUrl = magazineSiteUrl) {
  return allMagazineArticles.map((article) => ({
    url: `${siteUrl}${magazinePath(article.slug)}`,
    lastModified: article.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));
}

/** 디렉토리 화면의 canonical·og:url. */
export function magazineDirectoryUrl(id: MagazineCategoryId, siteUrl = magazineSiteUrl) {
  return absoluteUrl(magazineDirectoryPath(id), siteUrl);
}

/** 디렉토리 화면의 title·description·canonical. 20개 디렉토리가 같은 함수를 쓴다. */
export function magazineDirectoryMetadata(id: MagazineCategoryId): Metadata {
  const category = findMagazineCategory(id);
  const canonical = magazineDirectoryPath(id);
  const title = `${category.label} — 비자이토 매거진`;
  const description = category.metaDescription;
  return {
    title,
    description,
    keywords: [
      "비자이토 매거진",
      category.label,
      category.shortLabel,
      ...allMagazineArticles
        .filter((article) => article.category === id)
        .flatMap((article) => article.keywords)
        .slice(0, 8),
    ],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      siteName: "BIZAITO",
      locale: "ko_KR",
      images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: `${category.label} — 비자이토 매거진` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/brand/og-bizaito.png"],
    },
  };
}

/** 디렉토리 화면의 BreadcrumbList — 화면의 홈 > 매거진 > 디렉토리 순서와 같다. */
export function magazineDirectoryBreadcrumbSchema(
  id: MagazineCategoryId,
  siteUrl = magazineSiteUrl,
): JsonLdValue {
  const category = findMagazineCategory(id);
  const items = [
    { name: "홈", url: `${siteUrl}/` },
    { name: "매거진", url: `${siteUrl}/news` },
    { name: category.label, url: magazineDirectoryUrl(id, siteUrl) },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** 디렉토리 화면의 CollectionPage — 지금 보이는 글 목록 그대로 만든다. */
export function magazineDirectoryCollectionSchema(
  id: MagazineCategoryId,
  articles: readonly MagazineArticle[],
  siteUrl = magazineSiteUrl,
): JsonLdValue {
  const category = findMagazineCategory(id);
  const url = magazineDirectoryUrl(id, siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name: `비자이토 매거진 · ${category.label}`,
    description: category.description,
    inLanguage: "ko-KR",
    isPartOf: { "@type": "WebSite", name: "BIZAITO", url: siteUrl },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: article.title,
        url: magazineArticleUrl(article, siteUrl),
      })),
    },
  };
}

/** sitemap.xml에 넣을 20개 디렉토리 URL. */
export function magazineDirectorySitemapEntries(siteUrl = magazineSiteUrl) {
  return magazineCategories.map((category) => {
    /* 2027-01-01 네이버 서치어드바이저 점검 — 디렉토리의 마지막 실제 수정일 = 그 주제 최신 글의 updatedAt. */
    const latest = allMagazineArticles
      .filter((article) => article.category === category.id)
      .reduce((latest, article) => (article.updatedAt > latest ? article.updatedAt : latest), "");
    return {
      url: magazineDirectoryUrl(category.id, siteUrl),
      ...(latest ? { lastModified: latest } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    };
  });
}
