import { dataPrinciples, excludedSources, type RadarSnapshot } from "@/lib/data/catalog";

import { formatDateTime } from "./format";

/** 어떤 출처를 어떤 조건으로 읽는지 화면에 그대로 공개한다. */
export function DataMethod({ snapshot }: { snapshot: RadarSnapshot }) {
  return (
    <section aria-labelledby="data-method-heading">
      <p className="text-xs font-bold tracking-[0.14em] text-primary">METHOD &amp; SOURCES</p>
      <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl" id="data-method-heading">수집 기준과 출처</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">
        인증키가 필요 없는 공식 공개 피드만 읽습니다. 매일 06:30·18:30(한국시간)에 자동 수집하며, 실패한 출처는 숨기지 않고 표시합니다.
      </p>

      <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="space-y-2">
          <ul className="space-y-2 sm:hidden">
            {snapshot.sources.map((source) => (
              <li className="rounded-2xl border border-border bg-white p-4 shadow-sm" key={source.id}>
                <div className="flex items-start justify-between gap-2">
                  <a className="min-w-0 text-sm font-bold text-foreground underline decoration-border-strong underline-offset-2" href={source.url} rel="noopener noreferrer" target="_blank">
                    {source.name}
                  </a>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${source.ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                    {source.ok ? "정상" : "수집 실패"}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-text-muted">{source.operator} · 이번 수집 {source.entries}건</p>
                <p className="mt-1.5 text-[11px] leading-5 text-text-secondary">{source.usage}</p>
                <p className="mt-1 text-[11px] leading-4 text-text-muted">{formatDateTime(source.fetchedAt, "이전 수집분")}</p>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-2xl border border-border bg-white shadow-sm sm:block">
            <table className="w-full border-collapse text-left text-xs">
              <caption className="sr-only">자동 수집 출처 목록</caption>
              <thead className="bg-surface text-[11px] text-text-muted">
                <tr>
                  <th className="px-4 py-2 font-bold" scope="col">출처</th>
                  <th className="px-4 py-2 font-bold" scope="col">이번 수집</th>
                  <th className="px-4 py-2 font-bold" scope="col">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {snapshot.sources.map((source) => (
                  <tr className="align-top" key={source.id}>
                    <td className="min-w-0 px-4 py-3">
                      <a className="font-bold text-foreground underline decoration-border-strong underline-offset-2 hover:text-primary" href={source.url} rel="noopener noreferrer" target="_blank">
                        {source.name}
                      </a>
                      <p className="mt-0.5 text-[11px] leading-4 text-text-muted">{source.operator}</p>
                      <p className="mt-1 text-[11px] leading-4 text-text-secondary">{source.usage}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-text-secondary">{source.entries}건</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${source.ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                        {source.ok ? "정상" : "수집 실패"}
                      </span>
                      <p className="mt-1 text-[11px] leading-4 text-text-muted">{formatDateTime(source.fetchedAt, "이전 수집분")}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <h3 className="text-sm font-bold text-foreground">지키는 원칙</h3>
            <ul className="mt-3 space-y-2.5">
              {dataPrinciples.map((principle) => (
                <li className="min-w-0" key={principle.title}>
                  <p className="text-xs font-bold text-foreground">{principle.title}</p>
                  <p className="mt-0.5 text-[11px] leading-5 text-text-secondary">{principle.body}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-4">
            <h3 className="text-sm font-bold text-foreground">수집하지 않는 곳</h3>
            <ul className="mt-2 space-y-2">
              {excludedSources.map((source) => (
                <li className="text-[11px] leading-5 text-text-secondary" key={source.name}>
                  <span className="font-bold text-foreground">{source.name}</span> — {source.reason}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
