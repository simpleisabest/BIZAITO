import { radarCategoryMeta, statusLabel, type RadarEntry } from "@/lib/data/catalog";

import { formatDate } from "./format";

function toneOf(entry: RadarEntry, today: string) {
  const status = statusLabel(entry, today);
  if (status.startsWith("마감 D-")) return "border-amber-200 bg-amber-50 text-amber-800";
  if (status.startsWith("D-")) return "border-primary/25 bg-primary-soft text-primary";
  if (status === "상시·소진 시까지") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "정책 발표") return "border-purple-200 bg-purple-50 text-purple-700";
  return "border-border bg-surface text-text-muted";
}

export function GrantCard({ entry, today }: { entry: RadarEntry; today: string }) {
  const category = radarCategoryMeta[entry.category];
  return (
    <article className="interactive-card flex h-full min-w-0 flex-col rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-bold text-primary">{category.label}</span>
        <span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${toneOf(entry, today)}`}>{statusLabel(entry, today)}</span>
        {entry.tags.includes("소상공인·1인") ? (
          <span className="rounded-full border border-border bg-white px-2.5 py-1 text-[11px] font-semibold text-text-secondary">소상공인·1인</span>
        ) : null}
      </div>

      <h3 className="mt-3 line-clamp-3 break-words text-base font-bold leading-6 text-foreground">{entry.title}</h3>

      <dl className="mt-3 space-y-1.5 text-xs leading-5">
        <div className="flex min-w-0 gap-2">
          <dt className="shrink-0 font-semibold text-text-muted">{entry.kind === "press" ? "발표일" : "신청기간"}</dt>
          <dd className="min-w-0 break-words text-text-secondary">
            {entry.kind === "press" ? formatDate(entry.publishedAt) : entry.periodText || "원문에서 확인"}
          </dd>
        </div>
        <div className="flex min-w-0 gap-2">
          <dt className="shrink-0 font-semibold text-text-muted">소관</dt>
          <dd className="min-w-0 break-words text-text-secondary">
            {entry.agency || "원문 확인"}
            {entry.operator && entry.operator !== "직접수행" ? <span className="text-text-muted"> · {entry.operator}</span> : null}
          </dd>
        </div>
        <div className="flex min-w-0 gap-2">
          <dt className="shrink-0 font-semibold text-text-muted">지역</dt>
          <dd className="min-w-0 break-words text-text-secondary">{entry.region}</dd>
        </div>
      </dl>

      <div className="mt-auto pt-4">
        <a
          className="inline-flex min-h-11 items-center text-sm font-bold text-primary hover:text-primary-hover focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          href={entry.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          {entry.kind === "press" ? "보도자료 원문" : "공고 원문"} <span aria-hidden="true" className="ml-1">↗</span>
        </a>
        <p className="mt-1 text-[11px] leading-4 text-text-muted">{entry.sourceName} · {formatDate(entry.publishedAt)}</p>
      </div>
    </article>
  );
}
