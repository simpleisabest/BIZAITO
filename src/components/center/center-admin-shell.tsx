import Link from "next/link";

import { AdminIcon } from "@/components/admin/admin-icon";
import { ContextHelpLink } from "@/components/help/context-help-link";
import type { CenterAdminModel } from "@/lib/center/admin-data";

const items = [
  ["", "대시보드", "overview", true], ["members", "회원", "members", true],
  ["sales", "고객·영업", "payments", true], ["instructors", "컨설턴트·직원", "centers", true],
  ["instructors", "교육", "centers", true], ["", "콘텐츠", "campaigns", false],
  ["", "프로젝트", "overview", false], ["", "마켓", "overview", false],
  ["financial", "금융", "payments", true],
  ["settlements", "매출·정산", "settlements", true], ["funnels", "성과", "campaigns", true],
  ["settings", "설정", "settings", true],
] as const;

const previewPaths: Readonly<Record<string, string>> = {
  "": "/center-preview/admin",
  financial: "/center-preview/admin/financial",
  funnels: "/center-preview/admin/funnels",
  members: "/center-preview/admin/members",
  instructors: "/center-preview/admin/instructors",
  sales: "/center-preview/admin/sales",
  settlements: "/center-preview/admin/settlements",
  settings: "/center-preview/admin/settings",
};

function Navigation({ locale, previewMode }: { locale: string; previewMode: boolean }) {
  return <nav aria-label="센터 관리자 메뉴" className="space-y-1">{items.map(([path, label, icon, available]) => {
    const content = <><AdminIcon name={icon} className="size-5" /><span>{label}</span>{!available&&<span className="ml-auto text-[9px] font-black text-slate-400">PREVIEW</span>}</>;
    const previewPath = previewPaths[path];
    return available
      ? <Link key={label} href={previewMode && previewPath ? previewPath : `/${locale}/center/admin${path ? `/${path}` : ""}`} className="flex min-h-[48px] items-center gap-3 rounded-xl px-3 text-sm font-bold text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950">{content}</Link>
      : <span key={label} aria-disabled="true" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold text-slate-400">{content}</span>;
  })}</nav>;
}

export function CenterAdminShell({ children, locale, model, previewMode = false }: { children: React.ReactNode; locale: string; model: CenterAdminModel; previewMode?: boolean }) {
  return <div className="phase3-center-admin min-h-dvh bg-neutral-50 text-neutral-950">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white p-5 lg:block">
      <Link href={`/${locale}/center/admin`} className="inline-flex min-h-[48px] items-center text-lg font-semibold tracking-tight">BIZAITO <span className="ml-1 text-neutral-500">CENTER</span></Link>
      <div className="my-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-neutral-950"><p className="text-xs text-neutral-500">운영 센터</p><p className="mt-1 font-semibold">{model.center.name}</p><p className="mt-1 text-xs text-neutral-500">{model.center.region ?? "DATA UNAVAILABLE"} · {model.center.status}</p></div>
      <Navigation locale={locale} previewMode={previewMode} />
      <p className="absolute bottom-5 left-5 right-5 rounded-xl bg-slate-100 p-3 text-[11px] leading-5 text-slate-500">본사 Admin과 분리된<br />센터 전용 관리 영역</p>
    </aside>
    <div className="lg:pl-64">
      <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
        <details className="relative lg:hidden"><summary className="grid size-[48px] cursor-pointer list-none place-items-center rounded-xl border border-slate-200" aria-label="센터 메뉴 열기"><AdminIcon name="menu" className="size-5" /></summary><div className="absolute left-0 top-14 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl"><Navigation locale={locale} previewMode={previewMode} /></div></details>
        <div className="ml-auto flex items-center gap-3"><ContextHelpLink compact /><div className="text-right"><p className="text-sm font-black">{model.center.manager ?? "관리자 정보 미연결"}</p><p className="text-xs text-slate-500">Center Manager · {model.center.code}</p></div></div>
      </header>
      <main className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  </div>;
}
