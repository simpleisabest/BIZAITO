import Link from "next/link";

import { daysUntil, entryStatus, type RadarEntry } from "@/lib/data/catalog";

import { formatDate } from "./format";

/** 마감이 가까운 공고부터 보여 준다. 목록과 달리 '언제까지 해야 하는지'가 먼저 보이게. */
export function DataDeadlineBoard({ entries, today }: { entries: readonly RadarEntry[]; today: string }) {
  if (entries.length === 0) {
    return (
      <section aria-labelledby="data-deadline-heading">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl" id="data-deadline-heading">이번 주 마감</h2>
        <p className="mt-3 rounded-2xl border border-dashed border-border-strong bg-white p-5 text-sm leading-6 text-text-secondary">
          지금은 7일 안에 마감하는 공고가 없습니다. 아래 전체 목록에서 상시 접수 공고를 확인하세요.
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="data-deadline-heading">
      <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-2">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-amber-700">CLOSING SOON</p>
          <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl" id="data-deadline-heading">이번 주 마감</h2>
        </div>
        <p className="text-xs font-semibold text-text-muted">오늘 {formatDate(today)} 기준</p>
      </div>

      <ul className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        {entries.map((entry) => {
          const left = entry.endDate ? daysUntil(entry.endDate, today) : null;
          const closing = entryStatus(entry, today) === "closing";
          return (
            <li className="min-w-0 p-4 sm:px-5" key={entry.id}>
              <a className="group flex min-w-0 items-start gap-3" href={entry.url} rel="noopener noreferrer" target="_blank">
                <span className={`mt-0.5 flex w-14 shrink-0 flex-col items-center rounded-xl border px-1 py-1.5 text-center ${closing ? "border-amber-200 bg-amber-50 text-amber-800" : "border-border bg-surface text-text-secondary"}`}>
                  <span className="text-[10px] font-semibold leading-3">{left !== null ? "마감까지" : "기간"}</span>
                  <span className="text-sm font-bold leading-5">{left !== null ? `D-${left}` : "원문"}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 break-words text-sm font-bold leading-5 text-foreground group-hover:text-primary sm:text-base sm:leading-6">{entry.title}</span>
                  <span className="mt-1 block truncate text-xs text-text-secondary">
                    {entry.agency}
                    {entry.operator && entry.operator !== "직접수행" ? ` · ${entry.operator}` : ""} · {entry.region}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-text-muted">신청기간 {entry.periodText || "원문 확인"}</span>
                </span>
                <span aria-hidden="true" className="mt-1 shrink-0 text-text-muted">↗</span>
              </a>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
        <p className="text-[11px] leading-4 text-text-muted">표시한 D-day는 공고문 신청기간 마지막 날 기준입니다. 기관 사정으로 조기 마감될 수 있어 원문을 확인하세요.</p>
        <Link className="text-xs font-bold text-primary" href="/data?status=closing">마감 임박 전체 보기 →</Link>
      </div>
    </section>
  );
}
