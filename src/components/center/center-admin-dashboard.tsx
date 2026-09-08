import Link from "next/link";

import type { CenterAdminModel } from "@/lib/center/admin-data";

const operatingAreas = [
  ["회원", "가입 및 센터 귀속 상태", "members"],
  ["Consultant", "소속과 활동 상태", "instructors"],
  ["고객·영업", "상담과 거래 확인", "sales"],
  ["모집·전환", "유입 단계와 확인 지점", "funnels"],
  ["매출·정산", "거래와 지급 전 상태", "settlements"],
] as const;

export function CenterAdminDashboard({ model, locale }: { model: CenterAdminModel; locale: string }) {
  return <div className="space-y-5 sm:space-y-6">
    <header className="rounded-3xl border border-neutral-200 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold tracking-[.16em] text-neutral-500">CENTER OVERVIEW</p><span className="rounded-full bg-neutral-100 px-3 py-2 text-[11px] font-bold text-neutral-700">READ ONLY</span></div>
      <p className="mt-5 break-words text-sm font-semibold text-neutral-600">{model.center.name}</p>
      <h1 className="mt-2 break-keep text-3xl font-semibold tracking-tight sm:text-4xl">센터 운영 상태를 확인하세요</h1>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-600">현재 연결된 범위와 연결되지 않은 운영 DATA를 구분하고, 필요한 운영 영역으로 이동합니다.</p>
      <Link href={`/${locale}/center/admin/members`} className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-bold text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-violet-500">회원 운영 확인</Link>
    </header>

    <section aria-labelledby="overview-status-title" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6"><p className="text-xs font-black tracking-[.14em] text-amber-800">DATA UNAVAILABLE</p><h2 id="overview-status-title" className="mt-2 text-xl font-black text-amber-950">운영 지표가 아직 연결되지 않았습니다</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-amber-900">회원 수, Consultant 수, Lead, 매출, 전환율, 정산과 최근 활동은 0이 아닙니다. 검증된 센터 귀속 Source가 연결되기 전에는 수치로 표시하지 않습니다.</p></section>

    <section aria-labelledby="operating-map-title"><div><p className="text-xs font-black tracking-[.14em] text-violet-700">WORKSPACE MAP</p><h2 id="operating-map-title" className="mt-1 text-xl font-black">운영 영역</h2></div><div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{operatingAreas.map(([label, description, path]) => <article key={label} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="break-words font-black">{label}</h3><p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">{description}</p><Link href={`/${locale}/center/admin/${path}`} className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-violet-700 underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-4 focus-visible:outline-violet-200">영역 열기</Link></article>)}</div></section>

    <section aria-labelledby="source-status-title" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 id="source-status-title" className="text-xl font-black">연결 상태</h2><dl className="mt-4 grid gap-3 sm:grid-cols-2">{[["센터 기본 정보", "READ ONLY · 연결됨"], ["회원·Consultant 운영 DATA", "NOT CONNECTED"], ["고객·매출·전환 DATA", "NOT CONNECTED"], ["정산·활동 DATA", "NOT CONNECTED"]].map(([label, value]) => <div key={label} className="flex min-h-12 flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3"><dt className="text-sm font-bold text-slate-700">{label}</dt><dd className="text-xs font-black text-slate-500">{value}</dd></div>)}</dl></section>
  </div>;
}
