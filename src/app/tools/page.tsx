import type { Metadata } from "next";
import Link from "next/link";

import { SelfServeActions } from "@/components/consult/self-serve-actions";
import { AffiliateRecommendation } from "@/components/affiliate/affiliate-recommendation";
import { Container } from "@/components/ui";
import { findProduct, type MarketplaceProduct } from "@/config/marketplace";

const pageDescription =
  "업무와 비즈니스에 필요한 AI 도구를 이름·설명·카테고리로 찾고, 공식 URL과 가격 유형, 제공 기업을 함께 확인하는 BIZAITO TOOLS.";

export const metadata: Metadata = {
  alternates: { canonical: "/tools" },
  title: "AI 도구",
  description: pageDescription,
};

type ToolEntry = {
  slug: string;
  priceType: string;
  provider: string;
  keywords: readonly string[];
  note?: string;
};

/**
 * PRD TOOLS 요구사항: 도구 목록·카테고리·검색, 공식 URL, 가격 유형, 제공 기업 표시.
 * 확인되지 않은 가격은 숫자로 쓰지 않고 "별도 안내"로 표시한다.
 */
const toolEntries: readonly ToolEntry[] = [
  {
    slug: "neostools",
    priceType: "무료",
    provider: "비자이토",
    keywords: ["계산기", "타이머", "pdf", "이미지", "qr", "seo", "aeo", "geo", "무료"],
  },
  {
    slug: "fixworld",
    priceType: "무료",
    provider: "비자이토",
    keywords: ["프린터", "스캐너", "오류", "문제해결", "가이드"],
  },
  {
    slug: "indexworld",
    priceType: "무료",
    provider: "비자이토",
    keywords: ["경제", "통계", "지표", "인구", "부동산", "데이터"],
  },
  {
    slug: "backlinksignal",
    priceType: "별도 안내",
    provider: "비자이토",
    keywords: ["백링크", "seo", "레이더", "검색", "인용"],
    note: "진단 범위와 이용 조건은 FAQ에서 안내합니다.",
  },
  {
    slug: "cloudtem",
    priceType: "별도 안내",
    provider: "비자이토",
    keywords: ["커머스", "자동화", "상품등록", "쇼핑몰", "sns"],
    note: "도입 범위에 따라 조건이 달라집니다.",
  },
  {
    slug: "winnertradingx",
    priceType: "별도 안내",
    provider: "비자이토",
    keywords: ["트레이딩", "페이퍼", "리그", "훈련"],
  },
] as const;

type ToolsPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function matches(product: MarketplaceProduct, entry: ToolEntry, query: string) {
  if (!query) return true;
  const haystack = [
    product.name,
    product.nameEn,
    product.tagline,
    product.description,
    product.statusLabel,
    ...entry.keywords,
  ]
    .join(" ")
    .toLocaleLowerCase("ko");
  return haystack.includes(query.toLocaleLowerCase("ko"));
}

export default async function ToolsPage({ searchParams }: ToolsPageProps) {
  const params = await searchParams;
  const query = firstValue(params.q).trim();

  const tools = toolEntries
    .map((entry) => {
      const product = findProduct(entry.slug);
      return product ? { entry, product } : null;
    })
    .filter((item): item is { entry: ToolEntry; product: MarketplaceProduct } => item !== null)
    .filter(({ entry, product }) => matches(product, entry, query));

  return (
    <div className="min-w-0 bg-background pb-16 sm:pb-20">
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-primary">BIZAITO TOOLS</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              AI 도구 디렉터리
            </h1>
            <p className="mt-5 text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
              필요한 AI 도구를 이름·설명·카테고리로 찾습니다. 각 도구는 공식 URL, 가격 유형,
              제공 기업을 함께 표시하며, 운영자 검토를 거쳐 공개합니다.
            </p>
          </div>

          <form action="/tools" className="mt-7 flex w-full max-w-2xl gap-2" role="search">
            <label className="sr-only" htmlFor="tools-search">
              도구 검색
            </label>
            <input
              defaultValue={query}
              id="tools-search"
              name="q"
              placeholder="도구 이름, 기능, 카테고리로 검색 (예: PDF, SEO, 프린터)"
              type="search"
            />
            <button
              className="interactive-button inline-flex min-h-11 shrink-0 items-center rounded-[var(--radius-button)] border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
              type="submit"
            >
              검색
            </button>
          </form>
        </Container>
      </section>

      <section aria-labelledby="tool-list-title" className="mt-10 sm:mt-12">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="tool-list-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
              {query ? `'${query}' 검색 결과` : "공개된 도구"}
            </h2>
            <p className="text-sm font-semibold text-text-muted">{tools.length}개 도구</p>
          </div>

          {tools.length > 0 ? (
            <ul className="mt-5 grid min-w-0 gap-3">
              {tools.map(({ entry, product }) => (
                <li
                  className="interactive-card min-w-0 rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm sm:p-6"
                  data-tool={product.slug}
                  key={product.slug}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-foreground">{product.name}</h3>
                        <span className="rounded-full bg-surface-subtle px-2.5 py-1 text-[11px] font-bold text-text-secondary">
                          {product.nameEn}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            product.status === "live"
                              ? "bg-success-soft text-success"
                              : "bg-warning-soft text-warning"
                          }`}
                        >
                          {product.statusLabel}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold leading-6 text-foreground">
                        {product.tagline}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-text-secondary">{product.description}</p>
                      {entry.note ? (
                        <p className="mt-2 text-xs leading-5 text-text-muted">{entry.note}</p>
                      ) : null}
                      <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-text-secondary">
                        <div className="flex gap-1.5">
                          <dt className="font-semibold text-text-muted">가격 유형</dt>
                          <dd>{entry.priceType}</dd>
                        </div>
                        <div className="flex gap-1.5">
                          <dt className="font-semibold text-text-muted">제공 기업</dt>
                          <dd>{entry.provider}</dd>
                        </div>
                        <div className="flex min-w-0 gap-1.5">
                          <dt className="shrink-0 font-semibold text-text-muted">공식 URL</dt>
                          <dd className="min-w-0 truncate">{product.url}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="shrink-0 sm:w-44">
                      {product.status === "live" ? (
                        <a
                          className="interactive-button inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-primary/20 bg-primary-soft px-4 py-2 text-sm font-semibold text-primary hover:border-primary/40 hover:bg-primary/10"
                          href={product.url}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          도구 열기
                          <span aria-hidden="true">↗</span>
                          <span className="sr-only">(새 창에서 열림)</span>
                        </a>
                      ) : (
                        <span className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-border bg-surface-subtle px-4 py-2 text-sm font-semibold text-text-muted">
                          준비 중
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-[var(--radius-card)] border border-border bg-surface p-8 text-center">
              <p className="text-base font-bold text-foreground">검색 결과가 없습니다.</p>
              <p className="mt-2 text-sm text-text-secondary">
                다른 이름이나 기능으로 다시 검색해 보세요.
              </p>
              <Link
                className="interactive-button mt-5 inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground"
                href="/tools"
              >
                전체 도구 보기
              </Link>
            </div>
          )}

          <div className="mt-6 rounded-[var(--radius-card)] border border-border bg-surface-subtle p-5">
            <p className="text-sm font-bold text-foreground">도구 등록</p>
            <p className="mt-1 text-sm leading-6 text-text-secondary">
              도구 등록과 공개는 운영자 검토를 거칩니다. 등록 화면은 준비 중이며, 그동안 등록
              기준은 FAQ에서 확인할 수 있습니다. 확인되지 않은 성과나 순위는 표시하지 않습니다.
            </p>
            <div className="mt-4">
              <SelfServeActions
                primaryHref="/faq"
                primaryLabel="등록 기준 FAQ 보기"
                secondaryHref="/tools"
                secondaryLabel="도구 디렉터리"
              />
            </div>
          </div>

          <AffiliateRecommendation
            className="mt-6"
            heading="도구를 고른 뒤 필요한 것"
            limit={2}
            variant="app"
          />
        </Container>
      </section>
    </div>
  );
}
