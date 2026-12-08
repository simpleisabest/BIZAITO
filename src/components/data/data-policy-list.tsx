import type { RadarEntry } from "@/lib/data/catalog";

import { formatDate } from "./format";

/** 부처 보도자료 — 신청기간은 없지만 제도·예산 변경을 먼저 알아야 공고를 놓치지 않는다. */
export function DataPolicyList({ entries }: { entries: readonly RadarEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <section aria-labelledby="data-policy-heading">
      <p className="text-xs font-bold tracking-[0.14em] text-purple-700">POLICY</p>
      <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl" id="data-policy-heading">제도·예산 변화</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">중소벤처기업부가 발표한 내용을 제목과 발표일로만 정리했습니다. 세부 내용은 원문에서 확인하세요.</p>

      <ul className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        {entries.map((entry) => (
          <li className="min-w-0" key={entry.id}>
            <a className="group flex min-w-0 items-start gap-3 p-4 sm:px-5" href={entry.url} rel="noopener noreferrer" target="_blank">
              <span className="mt-0.5 shrink-0 rounded-lg bg-purple-50 px-2 py-1 text-[11px] font-bold text-purple-700">발표</span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 break-words text-sm font-bold leading-5 text-foreground group-hover:text-primary">{entry.title}</span>
                <span className="mt-0.5 block text-[11px] text-text-muted">{formatDate(entry.publishedAt)} · {entry.sourceName}</span>
              </span>
              <span aria-hidden="true" className="mt-1 shrink-0 text-text-muted">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
