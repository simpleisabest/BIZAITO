import type { Metadata } from "next";
import Link from "next/link";

import { SearchChatbotCta } from "@/components/search/search-chatbot-cta";
import { Container } from "@/components/ui";
import {
  publicSearchCatalog,
  searchPublicCatalog,
  type PublicSearchCategory,
  type PublicSearchItem,
} from "@/lib/search/public-search-catalog";

export const metadata: Metadata = {
  title: "통합검색",
  description: "BIZAITO의 AI 도구, 전문가, 교육, 뉴스와 프로젝트를 통합검색합니다.",
  robots: { index: false, follow: true },
};

const categoryOrder: readonly PublicSearchCategory[] = [
  "MARKET",
  "NEWS",
  "TOOLS",
  "PRO",
  "ACADEMY",
  "PROJECTS",
];

const categoryStyles: Record<PublicSearchCategory, string> = {
  MARKET: "border-orange-200 bg-orange-50 text-orange-700",
  TOOLS: "border-blue-200 bg-blue-50 text-blue-700",
  NEWS: "border-cyan-200 bg-cyan-50 text-cyan-700",
  ACADEMY: "border-purple-200 bg-purple-50 text-purple-700",
  PRO: "border-violet-200 bg-violet-50 text-violet-700",
  PROJECTS: "border-amber-200 bg-amber-50 text-amber-700",
};

type SearchPageProps = {
  searchParams: Promise<{ category?: string | string[]; q?: string | string[] }>;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function isSearchCategory(value: string): value is PublicSearchCategory {
  return categoryOrder.includes(value as PublicSearchCategory);
}

function searchUrl(query: string, category?: PublicSearchCategory) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  return `/search?${params.toString()}`;
}

function ResultCard({ item }: { item: PublicSearchItem }) {
  return (
    <article className="interactive-card group flex h-full flex-col rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${categoryStyles[item.category]}`}>
          {item.category}
        </span>
        <span aria-hidden="true" className={`flex size-10 items-center justify-center rounded-xl border text-lg ${categoryStyles[item.category]}`}>
          ↗
        </span>
      </div>
      <h2 className="mt-5 text-xl font-bold text-foreground">{item.title}</h2>
      <p className="mt-2 text-sm leading-6 text-text-secondary">{item.description}</p>
      <div className="mt-4 flex flex-wrap gap-1.5" aria-label="관련 태그">
        {item.keywords.slice(0, 4).map((keyword) => (
          <span className="rounded-md bg-surface px-2 py-1 text-xs text-text-muted" key={keyword}>
            {keyword}
          </span>
        ))}
      </div>
      <Link className="mt-6 inline-flex min-h-11 items-center font-bold text-primary focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40" href={item.url}>
        서비스로 이동 <span aria-hidden="true" className="ml-1 transition-transform group-hover:translate-x-1">→</span>
      </Link>
    </article>
  );
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = firstValue(params.q).trim();
  const categoryValue = firstValue(params.category).toUpperCase();
  const activeCategory = isSearchCategory(categoryValue) ? categoryValue : undefined;
  const matchingResults = searchPublicCatalog(query);
  const results = activeCategory
    ? matchingResults.filter((item) => item.category === activeCategory)
    : matchingResults;
  const availableCategories = categoryOrder.filter((category) =>
    publicSearchCatalog.some((item) => item.category === category),
  );

  return (
    <div className="bg-[linear-gradient(180deg,#f8faff_0%,#ffffff_34%)] py-10 sm:py-14">
      <Container>
        <header>
          <p className="text-sm font-bold tracking-[0.14em] text-primary">AI BUSINESS DISCOVERY SEARCH</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {query ? `“${query}” 검색결과` : "BIZAITO 통합검색"}
          </h1>
          <p className="mt-3 text-sm text-text-secondary" aria-live="polite">
            {query ? `실제 공개 서비스 ${results.length}개` : "상단 검색창에 찾고 싶은 내용을 입력해 주세요."}
          </p>
        </header>

        <nav aria-label="검색 결과 카테고리" className="mt-7 overflow-x-auto pb-2">
          <div className="flex min-w-max gap-2">
            <Link aria-current={!activeCategory ? "page" : undefined} className="search-filter-chip" href={searchUrl(query)}>
              전체
            </Link>
            {availableCategories.map((category) => (
              <Link
                aria-current={activeCategory === category ? "page" : undefined}
                className="search-filter-chip"
                href={searchUrl(query, category)}
                key={category}
              >
                {category}
              </Link>
            ))}
          </div>
        </nav>

        {results.length > 0 ? (
          <section aria-label="통합검색 결과" className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {results.map((item) => <ResultCard item={item} key={item.url} />)}
          </section>
        ) : query ? (
          <section className="mt-6 rounded-3xl border border-primary/15 bg-white p-6 shadow-[0_16px_40px_rgba(37,99,235,0.08)] sm:p-9" aria-labelledby="no-search-results">
            <h2 className="text-xl font-bold text-foreground" id="no-search-results">찾으시는 결과가 아직 없습니다.</h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary">검색어의 철자를 확인하거나 현재 공개된 서비스 카테고리를 둘러보세요.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link className="interactive-button inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-bold text-white" href="/tools">TOOLS 둘러보기</Link>
              <Link className="interactive-button inline-flex min-h-11 items-center rounded-xl border border-border-strong bg-white px-4 text-sm font-bold text-foreground" href="/pro">전문가 찾아보기</Link>
              <SearchChatbotCta />
            </div>
            <p className="mt-4 text-xs text-text-muted">검색은 공개 기능이며, BIZAITO AI 대화는 기존 회원전용 정책을 따릅니다.</p>
          </section>
        ) : (
          <section className="mt-6 rounded-3xl border border-border bg-white p-6 text-sm text-text-secondary shadow-sm sm:p-8">
            검색어를 입력하면 현재 공개된 BIZAITO 서비스에서 결과를 찾습니다.
          </section>
        )}
      </Container>
    </div>
  );
}
