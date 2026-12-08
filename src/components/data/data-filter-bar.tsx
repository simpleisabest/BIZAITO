import Link from "next/link";

import { radarCategoryMeta, type RadarFilters, type RadarSummary } from "@/lib/data/catalog";

const STATUS_OPTIONS = [
  { label: "전체 상태", value: "" },
  { label: "7일 내 마감", value: "closing" },
  { label: "최근 7일 등록", value: "fresh" },
  { label: "상시·소진 시까지", value: "open-ended" },
] as const;

function selectClass() {
  return "min-h-11 min-w-0 rounded-xl border border-border-strong bg-white px-3 text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary";
}

export function DataFilterBar({
  filters,
  resultCount,
  summary,
}: {
  filters: RadarFilters;
  resultCount: number;
  summary: RadarSummary;
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold text-foreground" id="data-list-heading">지원사업 찾기</h2>
        <p className="text-xs font-semibold text-text-muted">조건에 맞는 공고 {resultCount.toLocaleString("ko-KR")}건</p>
      </div>

      <form action="/data" className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_auto]" method="get" role="search">
        <label className="sr-only" htmlFor="data-filter-q">검색어</label>
        <input
          className={`${selectClass()} lg:min-h-11`}
          defaultValue={filters.q}
          id="data-filter-q"
          name="q"
          placeholder="공고명·기관·지역 검색"
          type="search"
        />

        <label className="sr-only" htmlFor="data-filter-category">분야</label>
        <select className={selectClass()} defaultValue={filters.category ?? ""} id="data-filter-category" name="category">
          <option value="">전체 분야</option>
          {summary.categories.map((category) => (
            <option key={category.id} value={category.id}>
              {radarCategoryMeta[category.id as keyof typeof radarCategoryMeta]?.label ?? category.label} ({category.count})
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="data-filter-region">지역</label>
        <select className={selectClass()} defaultValue={filters.region ?? ""} id="data-filter-region" name="region">
          <option value="">전체 지역</option>
          {summary.regions.map((region) => (
            <option key={region.id} value={region.id}>
              {region.label} ({region.count})
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="data-filter-status">상태</label>
        <select className={selectClass()} defaultValue={filters.status ?? ""} id="data-filter-status" name="status">
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <div className="flex gap-2 sm:col-span-2 lg:col-span-1 lg:justify-end">
          <button className="interactive-button min-h-11 flex-1 rounded-xl bg-primary px-5 text-sm font-bold text-white lg:flex-none" type="submit">적용</button>
          <Link className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-border-strong bg-white px-4 text-sm font-bold text-foreground lg:flex-none" href="/data">초기화</Link>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap gap-1.5" aria-label="빠른 필터">
        {summary.tags.slice(0, 6).map((tag) => {
          const href = `/data?${new URLSearchParams({ ...(filters.q ? { q: filters.q } : {}), tag: tag.id }).toString()}`;
          const active = filters.tag === tag.id;
          return (
            <Link
              aria-current={active ? "true" : undefined}
              className={`inline-flex min-h-9 items-center rounded-full border px-3 text-xs font-semibold transition-colors ${active ? "border-primary bg-primary-soft text-primary" : "border-border bg-surface text-text-secondary hover:border-primary hover:text-primary"}`}
              href={active ? "/data" : href}
              key={tag.id}
            >
              {tag.label} <span className="ml-1 text-text-muted">{tag.count}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
