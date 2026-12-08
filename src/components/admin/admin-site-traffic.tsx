import type { TrafficOverview, TrafficSiteRow } from "@/lib/traffic/store";

import { AdminRefreshButton } from "./admin-refresh-button";

function format(value: number): string {
  return Number.isFinite(value) ? value.toLocaleString("ko-KR") : "0";
}

function Counter({ counter, muted }: { counter: Readonly<{ views: number; visitors: number }>; muted: boolean }) {
  if (muted) return <span className="text-slate-300">—</span>;
  return (
    <span className="block leading-5">
      <span className="block text-[13px] font-black text-slate-900">{format(counter.views)}</span>
      <span className="block text-[10px] font-semibold text-slate-400">방문 {format(counter.visitors)}</span>
    </span>
  );
}

function SiteRow({ site }: { site: TrafficSiteRow }) {
  const pending = !site.connected;
  return (
    <tr className="border-b border-slate-100 last:border-0">
      <th scope="row" className="py-2 pr-3 text-left align-middle">
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className="break-keep text-[12.5px] font-bold text-slate-800">{site.name}</span>
          <span className="break-all text-[10px] font-medium text-slate-400">
            {site.url ? (
              <a href={site.url} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 hover:underline">
                {site.host} ↗
              </a>
            ) : (
              site.host
            )}
          </span>
          {pending ? <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500">연동 대기</span> : null}
        </span>
      </th>
      <td className="px-2 py-2 align-middle text-right tabular-nums">
        <Counter counter={site.today} muted={pending} />
      </td>
      <td className="px-2 py-2 align-middle text-right tabular-nums">
        <Counter counter={site.week} muted={pending} />
      </td>
      <td className="px-2 py-2 align-middle text-right tabular-nums">
        <Counter counter={site.total} muted={pending} />
      </td>
      <td className="py-2 pl-2 align-middle text-right text-[10px] font-semibold text-slate-400">
        {site.lastDay ?? "—"}
      </td>
    </tr>
  );
}

/**
 * 사이트별 접속 통계 — 커맨드 센터 본문.
 *
 * 숫자는 `POST /api/track` → Cloudflare D1 집계에서만 나온다.
 * 저장소가 없거나 쿼리가 실패하면 숫자를 만들지 않고 "연동 대기"로 표시한다.
 */
export function AdminSiteTraffic({ overview }: { overview: TrafficOverview }) {
  const { available, reason, totals, sites, trackingSince, generatedAt } = overview;
  const connectedCount = sites.filter((site) => site.connected).length;

  const statusLabel = available ? `실측 · ${connectedCount}/${sites.length}곳 수집 중` : "연동 대기";
  const statusClass = available
    ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
    : "bg-amber-50 text-amber-700 ring-amber-100";

  return (
    <section
      aria-labelledby="site-traffic-title"
      className="h-full rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_36px_rgba(15,23,42,.04)] sm:p-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-black tracking-[.14em] text-blue-600">SITE TRAFFIC</p>
          <h2 id="site-traffic-title" className="mt-1 text-xl font-black tracking-[-.02em] text-slate-950">
            사이트 접속 통계
          </h2>
          <p className="mt-1 break-keep text-xs leading-5 text-slate-500">
            자체 1차 트래킹(Cloudflare D1)으로 직접 센 숫자입니다. 오늘은 한국 시간 기준이며, 관리자 화면 방문은 빼고 셉니다.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-[10px] font-black ring-1 ${statusClass}`}>{statusLabel}</span>
          <AdminRefreshButton />
        </div>
      </header>

      {!available ? (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="text-xs font-black text-amber-800">
            {reason === "query-failed" ? "수집 저장소 조회에 실패했습니다." : "수집 저장소가 아직 연결되지 않았습니다."}
          </p>
          <p className="mt-1 break-keep text-[11px] leading-5 text-amber-700">
            {reason === "query-failed"
              ? "D1 테이블이 없거나 일시 오류입니다. 배포·마이그레이션 상태를 확인하면 다시 채워집니다. 숫자는 0으로 꾸며 넣지 않습니다."
              : "Cloudflare D1 바인딩(DB)과 traffic 테이블이 준비되면 이 화면이 자동으로 실측 숫자로 바뀝니다. 그전까지는 0이나 추정값을 넣지 않습니다."}
          </p>
        </div>
      ) : null}

      <dl className="mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "오늘", value: totals.today },
          { label: "최근 7일", value: totals.week },
          { label: "누적", value: totals.total },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl bg-slate-50/80 p-3">
            <dt className="text-[10px] font-black tracking-[.08em] text-slate-400">{item.label}</dt>
            <dd className="mt-1 text-lg font-black tabular-nums text-slate-900">
              {available ? format(item.value.views) : "—"}
              <span className="ml-1 text-[10px] font-bold text-slate-400">PV</span>
            </dd>
            <dd className="text-[10px] font-semibold text-slate-400">
              방문 {available ? format(item.value.visitors) : "—"}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 max-h-[340px] overflow-auto rounded-xl">
        <table className="w-full min-w-[520px] table-fixed border-collapse text-left">
          <thead>
            <tr className="sticky top-0 z-10 border-b border-slate-200 bg-white text-[9px] font-black tracking-[.1em] text-slate-400">
              <th scope="col" className="w-[40%] pb-2 pr-3 text-left">사이트</th>
              <th scope="col" className="w-[15%] px-2 pb-2 text-right">오늘</th>
              <th scope="col" className="w-[15%] px-2 pb-2 text-right">7일</th>
              <th scope="col" className="w-[15%] px-2 pb-2 text-right">누적</th>
              <th scope="col" className="w-[15%] pb-2 pl-2 text-right">마지막</th>
            </tr>
          </thead>
          <tbody>
            {sites.map((site) => (
              <SiteRow key={site.id} site={site} />
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 break-keep text-[10px] leading-5 text-slate-400">
        셈하는 방법: 페이지뷰는 화면 이동 1회, 방문은 그날 처음 온 사람 1명입니다. 누적 방문은 날마다 따로 센 방문자의 합이라 같은 사람이 다른 날 다시 오면 그날도 1명으로 셉니다.
        {trackingSince ? ` 첫 기록일 ${trackingSince}.` : " 아직 기록이 없습니다."} 화면 기준 {new Date(generatedAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}
      </p>
      {connectedCount < sites.length ? (
        <p className="mt-1 break-keep text-[10px] leading-5 text-slate-400">
          각 사이트의 숫자는 그 사이트에 추적 스크립트(<code className="rounded bg-slate-100 px-1">TrafficBeacon</code>)가 들어간 뒤부터 채워집니다. 지금은 “연동 대기”로 표시합니다.
        </p>
      ) : null}
    </section>
  );
}
