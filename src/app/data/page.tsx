import type { Metadata } from "next";
import Link from "next/link";

import {
  DataDeadlineBoard,
  DataDistribution,
  DataFilterBar,
  DataGuideList,
  DataMethod,
  DataNextStep,
  DataPolicyList,
  DataPracticeGrid,
  DataRadarHero,
  GrantCard,
} from "@/components/data";
import { Container } from "@/components/ui";
import {
  entryStatus,
  filterRadarEntries,
  getRadarSnapshot,
  isRadarStatus,
  radarCategoryMeta,
  summarizeRadar,
  todayKst,
  type RadarCategoryId,
  type RadarFilters,
} from "@/lib/data/catalog";

const pageDescription =
  "정부지원사업 공고·소상공인 지원사업을 공식 공개 출처에서 매일 모아 정리한 1인 창업가 실전 데이터. 마감 임박 공고, 마케팅 퍼널, AI 자동화, SEO 운영 기준까지 한 화면에서 확인하세요.";

export const metadata: Metadata = {
  alternates: { canonical: "/data" },
  description: pageDescription,
  openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }],  description: pageDescription, title: "BIZAITO DATA · 1인 창업가 실전 데이터" },
  title: "DATA · 1인 창업가 실전 데이터",
};

const PER_PAGE = 12;

type DataPageProps = {
  searchParams: Promise<{ category?: string | string[]; page?: string | string[]; q?: string | string[]; region?: string | string[]; status?: string | string[]; tag?: string | string[] }>;
};

export default async function DataPage({ searchParams }: DataPageProps) {
  const params = await searchParams;
  const snapshot = getRadarSnapshot();
  const today = todayKst();
  const summary = summarizeRadar(snapshot, today);

  const query = firstValue(params.q).trim();
  const categoryValue = firstValue(params.category);
  const category = Object.hasOwn(radarCategoryMeta, categoryValue) ? (categoryValue as RadarCategoryId) : undefined;
  const regionValue = firstValue(params.region);
  const region = summary.regions.some((item) => item.id === regionValue) ? regionValue : undefined;
  const tagValue = firstValue(params.tag);
  const tag = summary.tags.some((item) => item.id === tagValue) ? tagValue : undefined;
  const statusValue = firstValue(params.status);
  const status = isRadarStatus(statusValue) ? statusValue : undefined;
  const requestedPage = Number.parseInt(firstValue(params.page), 10);

  const filters: RadarFilters = { category, q: query, region, status, tag };
  const entries = filterRadarEntries(snapshot.entries, filters, today);
  const totalPages = Math.max(1, Math.ceil(entries.length / PER_PAGE));
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1;
  const pageEntries = entries.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const isFiltering = Boolean(query || category || region || tag || status);

  const closingEntries = snapshot.entries
    .filter((entry) => entryStatus(entry, today) === "closing")
    .sort((left, right) => (left.endDate ?? "").localeCompare(right.endDate ?? ""))
    .slice(0, 4);
  const policyEntries = snapshot.entries
    .filter((entry) => entry.kind === "press")
    .sort((left, right) => (right.publishedAt ?? "").localeCompare(left.publishedAt ?? ""))
    .slice(0, 4);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    dateModified: snapshot.generatedAt,
    description: pageDescription,
    isPartOf: { "@type": "WebSite", name: "BIZAITO", url: "https://www.bizaito.com" },
    name: "BIZAITO DATA · 1인 창업가 실전 데이터",
    url: "https://www.bizaito.com/data",
  };

  return (
    <div className="min-w-0 bg-white pb-16 sm:pb-20">
      <script dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }} type="application/ld+json" />
      <DataRadarHero query={query} snapshot={snapshot} summary={summary} />

      <Container className="min-w-0 space-y-10 pt-8 sm:space-y-12 sm:pt-10">
        {!isFiltering ? <DataDeadlineBoard entries={closingEntries} today={today} /> : null}

        <section aria-labelledby="data-list-heading" className="space-y-4">
          <DataFilterBar filters={filters} resultCount={entries.length} summary={summary} />

          {pageEntries.length > 0 ? (
            <div className="grid min-w-0 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
              {pageEntries.map((entry) => (
                <GrantCard entry={entry} key={entry.id} today={today} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-border-strong bg-surface p-6 text-sm leading-6 text-text-secondary">
              조건에 맞는 공고가 없습니다. 검색어를 줄이거나 필터를 초기화해 보세요.{" "}
              <Link className="font-bold text-primary" href="/data">전체 보기</Link>
            </p>
          )}

          {totalPages > 1 ? (
            <nav aria-label="공고 목록 페이지" className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
              {page > 1 ? (
                <Link className="inline-flex min-h-10 items-center rounded-xl border border-border-strong bg-white px-3 text-sm font-bold text-foreground" href={pageHref(filters, page - 1)}>
                  이전
                </Link>
              ) : null}
              {pageNumbers(page, totalPages).map((item, index) =>
                item === null ? (
                  <span className="px-1 text-text-muted" key={`gap-${index}`}>…</span>
                ) : (
                  <Link
                    aria-current={item === page ? "page" : undefined}
                    className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-bold ${item === page ? "border-primary bg-primary-soft text-primary" : "border-border-strong bg-white text-foreground"}`}
                    href={pageHref(filters, item)}
                    key={item}
                  >
                    {item}
                  </Link>
                ),
              )}
              {page < totalPages ? (
                <Link className="inline-flex min-h-10 items-center rounded-xl border border-border-strong bg-white px-3 text-sm font-bold text-foreground" href={pageHref(filters, page + 1)}>
                  다음
                </Link>
              ) : null}
            </nav>
          ) : null}
        </section>

        <DataNextStep />

        {!isFiltering ? <DataPolicyList entries={policyEntries} /> : null}
        <DataDistribution summary={summary} />
        <DataPracticeGrid />
        <DataGuideList />
        <DataMethod snapshot={snapshot} />
      </Container>
    </div>
  );
}

function pageHref(filters: RadarFilters, page: number) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.region) params.set("region", filters.region);
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.status) params.set("status", filters.status);
  if (page > 1) params.set("page", String(page));
  const suffix = params.toString();
  return suffix ? `/data?${suffix}` : "/data";
}

function pageNumbers(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((value) => value >= 1 && value <= total).sort((left, right) => left - right);
  const result: (number | null)[] = [];
  for (const [index, value] of sorted.entries()) {
    if (index > 0 && value - sorted[index - 1] > 1) result.push(null);
    result.push(value);
  }
  return result;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}
