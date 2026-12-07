import type { RadarSummary } from "@/lib/data/catalog";

function Bars({ items, tone }: { items: RadarSummary["categories"]; tone: string }) {
  const max = items.reduce((top, item) => Math.max(top, item.count), 0) || 1;
  return (
    <ul className="mt-4 space-y-2.5">
      {items.map((item) => (
        <li className="min-w-0" key={item.id}>
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="truncate font-semibold text-foreground">{item.label}</span>
            <span className="shrink-0 font-bold text-text-secondary">{item.count}</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface">
            <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.round((item.count / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Chips({ items }: { items: RadarSummary["regions"] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1.5 text-xs" key={item.id}>
          <span className="font-semibold text-foreground">{item.label}</span>
          <span className="ml-1.5 font-bold text-text-muted">{item.count}</span>
        </li>
      ))}
    </ul>
  );
}

/** 수집한 공고를 분야·지역·기관별로 센 값. 추정치가 아니라 이번 스냅샷의 실제 건수다. */
export function DataDistribution({ summary }: { summary: RadarSummary }) {
  return (
    <section aria-labelledby="data-distribution-heading">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-primary">DISTRIBUTION</p>
          <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl" id="data-distribution-heading">지금 열려 있는 공고의 분포</h2>
        </div>
        <p className="text-xs font-semibold text-text-muted">마감 지난 공고 제외 · 총 {summary.total - summary.closed}건</p>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <article className="rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
          <h3 className="text-sm font-bold text-foreground">분야</h3>
          <p className="mt-1 text-xs leading-5 text-text-muted">원문 지원분야 표기 기준</p>
          <Bars items={summary.categories} tone="bg-brand-gradient" />
        </article>

        <article className="rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
          <h3 className="text-sm font-bold text-foreground">지역</h3>
          <p className="mt-1 text-xs leading-5 text-text-muted">제목 [지역] 표기·소관기관 기준</p>
          <Chips items={summary.regions} />
        </article>

        <article className="rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
          <h3 className="text-sm font-bold text-foreground">소관 기관</h3>
          <p className="mt-1 text-xs leading-5 text-text-muted">공고를 낸 부처·지자체</p>
          <ol className="mt-4 space-y-2">
            {summary.agencies.map((agency, index) => (
              <li className="flex min-w-0 items-baseline gap-2 text-xs" key={agency.id}>
                <span className="w-4 shrink-0 font-bold text-text-muted">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate font-semibold text-foreground">{agency.label}</span>
                <span className="shrink-0 font-bold text-text-secondary">{agency.count}</span>
              </li>
            ))}
          </ol>
          {summary.medianDaysLeft !== null ? (
            <p className="mt-4 rounded-xl bg-surface px-3 py-2 text-[11px] leading-5 text-text-secondary">
              마감일이 있는 공고의 남은 기간 중간값은 {summary.medianDaysLeft}일입니다.
            </p>
          ) : null}
        </article>
      </div>
    </section>
  );
}
