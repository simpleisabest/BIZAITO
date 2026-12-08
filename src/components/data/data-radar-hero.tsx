import { Container } from "@/components/ui";
import type { RadarSnapshot, RadarSummary } from "@/lib/data/catalog";

import { formatDateTime, formatNumber } from "./format";

export function DataRadarHero({
  query,
  snapshot,
  summary,
}: {
  query: string;
  snapshot: RadarSnapshot;
  summary: RadarSummary;
}) {
  const failed = snapshot.failures.length;
  const stats = [
    { label: "수집 공고", value: summary.total, unit: "건" },
    { label: "7일 내 마감", value: summary.closing, unit: "건" },
    { label: "최근 7일 등록", value: summary.fresh, unit: "건" },
    { label: "자동 수집 출처", value: snapshot.counts.sources, unit: "곳" },
  ] as const;

  return (
    <section className="border-b border-border bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_100%)] py-9 sm:py-12" aria-labelledby="data-page-heading">
      <Container>
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-primary sm:text-sm">BIZAITO DATA · 1인 창업가 실전 데이터</p>
          <h1 className="mt-3 break-keep text-[1.75rem] font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl" id="data-page-heading">
            혼자 하는 사업에 바로 쓰는 데이터
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-text-secondary sm:mt-4 sm:text-base sm:leading-7">
            정부지원사업 공고와 소상공인 지원사업을 공식 공개 출처에서 매일 모아 정리합니다. 마케팅·AI 자동화·SEO 운영 기준까지 한 화면에서 확인하세요.
          </p>

          <form action="/data" className="mx-auto mt-6 flex max-w-3xl flex-col gap-2 rounded-2xl border border-border-strong bg-white p-2 shadow-[0_14px_40px_rgba(37,99,235,0.1)] sm:flex-row" method="get" role="search">
            <label className="sr-only" htmlFor="data-search">지원사업 검색</label>
            <input
              className="min-h-12 min-w-0 flex-1 bg-transparent px-4 text-base text-foreground outline-none placeholder:text-text-muted"
              defaultValue={query}
              id="data-search"
              name="q"
              placeholder="예: 소상공인, 온라인 판로, 정책자금"
              type="search"
            />
            <button className="interactive-button min-h-12 rounded-xl bg-brand-gradient px-6 text-sm font-bold text-white" type="submit">검색</button>
          </form>

          <div className="mx-auto mt-5 grid max-w-3xl grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {stats.map((stat) => (
              <div className="rounded-2xl border border-border bg-white px-3 py-3 text-left shadow-sm" key={stat.label}>
                <p className="text-[11px] font-semibold text-text-muted sm:text-xs">{stat.label}</p>
                <p className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
                  {formatNumber(stat.value)}
                  <span className="ml-0.5 text-xs font-semibold text-text-muted">{stat.unit}</span>
                </p>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[11px] leading-5 text-text-muted sm:text-xs">
            마지막 수집 {formatDateTime(snapshot.generatedAt)} · 공고 원문의 제목, 기관, 기간만 요약합니다. 신청 전 공고문 원문을 확인하세요.
          </p>
          {failed > 0 ? (
            <p className="mx-auto mt-2 max-w-2xl rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-5 text-amber-900 sm:text-xs">
              출처 {failed}곳은 이번 수집에 실패해 직전 수집분을 표시합니다. 아래 수집 기준에서 확인할 수 있습니다.
            </p>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
