"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { AdminIcon } from "@/components/admin/admin-icon";
import { BizaitoWordmark } from "@/components/brand/bizaito-wordmark";
import { ContextHelpLink } from "@/components/help/context-help-link";
import type { AdminNavigationGroup } from "@/config/admin/navigation";

const pageNames: Record<string, string> = { "/admin": "경영 현황", "/admin/campaigns": "AI 캠페인 스튜디오", "/admin/revenue-calculator": "수익·정산 계산기" };

export function AdminHeader({ navigation, roleLabel, centerLabel, routeBase, onOpenMobile }: { navigation: readonly AdminNavigationGroup[]; roleLabel: string; centerLabel: string | null; routeBase: "/admin" | "/admin-preview"; onOpenMobile: () => void }) {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const adminPathname = routeBase === "/admin" ? pathname : pathname.replace(/^\/admin-preview/, "/admin");
  const pageTitle = pageNames[adminPathname] ?? "통합 관제센터";
  const isDashboard = adminPathname === "/admin";
  const formattedDateTime = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short" }).format(new Date());
  const connectedItems = useMemo(() => navigation.flatMap((group) => group.items).filter((item) => item.availability === "connected"), [navigation]);
  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return normalizedQuery ? connectedItems.filter((item) => item.label.toLowerCase().includes(normalizedQuery)) : connectedItems;
  }, [connectedItems, query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if (event.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return <>
    <header className="sticky top-0 z-30 flex min-h-20 items-center gap-3 border-b border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 xl:px-8">
      <button type="button" onClick={onOpenMobile} className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden" aria-label="관리자 메뉴 열기"><AdminIcon name="menu" className="size-5" /></button>
      <div className="min-w-0"><div className="flex min-w-0 items-center gap-1.5"><BizaitoWordmark size="xs" variant="compact"/><p className="truncate text-[10px] font-semibold tracking-[0.1em] text-neutral-500">관리자 · 통합 관제센터 / {isDashboard ? "대시보드" : pageTitle}</p></div><p className="truncate text-base font-semibold tracking-tight text-neutral-950 sm:text-lg">{isDashboard ? "운영 현황과 다음 조치" : pageTitle}</p>{isDashboard ? <p className="hidden truncate text-[11px] text-neutral-500 sm:block">검증된 운영 상태와 필요한 조치를 확인합니다.</p> : null}</div>
      <div className="ml-auto flex items-center gap-2">
        <p suppressHydrationWarning className="hidden text-right text-[11px] font-medium leading-4 text-slate-400 2xl:block">{formattedDateTime}</p>
        <button type="button" onClick={() => setPaletteOpen(true)} className="hidden min-h-11 w-56 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 text-left text-sm text-neutral-500 transition hover:bg-neutral-50 md:flex" aria-haspopup="dialog"><span className="grid size-7 place-items-center rounded-lg bg-neutral-100 text-neutral-600"><AdminIcon name="search" className="size-3.5" /></span><span className="flex-1">메뉴 및 기능 검색</span><kbd className="rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[10px] text-neutral-500">Ctrl K</kbd></button>
        <button type="button" disabled title="기능 연결 안 됨" className="hidden min-h-11 items-center gap-2 rounded-xl border border-neutral-950 bg-neutral-950 px-3.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 sm:flex"><AdminIcon name="sparkles" className="size-4" />빠른 실행</button>
        <button type="button" disabled title="알림 연결 안 됨" className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-neutral-200 bg-white text-neutral-500 disabled:cursor-not-allowed" aria-label="알림 기능 연결 안 됨"><AdminIcon name="bell" className="size-[18px]" /></button>
        <ContextHelpLink compact />
        <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 xl:flex"><div className="text-right"><p className="text-[11px] font-bold text-slate-800">{roleLabel}</p><p className="text-[10px] text-slate-400">{centerLabel ?? "본사 운영 범위"}</p></div><span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 text-xs font-bold text-white">BA</span></div>
      </div>
    </header>
    {paletteOpen ? <div className="fixed inset-0 z-[70] grid place-items-start bg-slate-950/55 px-4 pt-[12vh] backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPaletteOpen(false); }}><section role="dialog" aria-modal="true" aria-label="관리자 메뉴 검색" className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0d1528] shadow-2xl shadow-slate-950/50"><div className="flex items-center gap-3 border-b border-white/8 px-4"><AdminIcon name="command" className="size-5 text-violet-300" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} aria-label="메뉴 및 기능 검색" placeholder="연결된 관리자 기능을 검색하세요" className="h-14 min-h-0 flex-1 rounded-none border-0 bg-transparent px-0 text-sm text-white outline-none placeholder:text-slate-600" /><button type="button" onClick={() => setPaletteOpen(false)} className="text-xs text-slate-500">닫기</button></div><div className="p-2"><p className="px-3 py-2 text-[10px] font-semibold tracking-widest text-slate-600">이동 가능한 메뉴</p>{filteredItems.map((item) => <Link key={item.id} href={routeBase === "/admin" ? item.href : item.href.replace(/^\/admin/, routeBase)} onClick={() => setPaletteOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><AdminIcon name={item.icon} className="size-4" />{item.label}<AdminIcon name="arrow" className="ml-auto size-4 text-slate-600" /></Link>)}{filteredItems.length === 0 ? <p className="px-3 py-6 text-center text-xs text-slate-500">일치하는 연결 메뉴가 없습니다.</p> : null}</div></section></div> : null}
  </>;
}
