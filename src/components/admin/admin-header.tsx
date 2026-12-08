"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { AdminIcon } from "@/components/admin/admin-icon";
import type { AdminNavigationGroup } from "@/config/admin/navigation";

const pageNames: Record<string, string> = { "/command": "커맨드 센터", "/command/campaigns": "AI 캠페인 스튜디오" };

export function AdminHeader({ navigation, roleLabel, centerLabel, routeBase, onOpenMobile }: { navigation: readonly AdminNavigationGroup[]; roleLabel: string; centerLabel: string | null; routeBase: "/command" | "/admin-preview"; onOpenMobile: () => void }) {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const adminPathname = routeBase === "/command" ? pathname : pathname.replace(/^\/admin-preview/, "/command");
  const pageTitle = pageNames[adminPathname] ?? "커맨드 센터";
  const isDashboard = adminPathname === "/command";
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
    <header className="sticky top-0 z-30 flex min-h-20 items-center gap-3 border-b border-violet-100/80 bg-white/92 px-4 py-3 backdrop-blur-xl sm:px-6 xl:px-8">
      <button type="button" onClick={onOpenMobile} className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden" aria-label="커맨드 센터 메뉴 열기"><AdminIcon name="menu" className="size-5" /></button>
      <div className="min-w-0"><p className="truncate text-[10px] font-bold tracking-[0.1em] text-violet-500">BIZAITO 커맨드 센터 / {isDashboard ? "대시보드" : pageTitle}</p><h1 className="truncate text-base font-black tracking-tight text-slate-950 sm:text-lg">{isDashboard ? "안녕하세요, 대표님! 👋" : pageTitle}</h1>{isDashboard ? <p className="hidden truncate text-[11px] text-slate-500 sm:block">BIZAITO 전체 사업 현황을 한눈에 분석하고 관리하세요.</p> : null}</div>
      <div className="ml-auto flex items-center gap-2">
        <p suppressHydrationWarning className="hidden text-right text-[11px] font-medium leading-4 text-slate-400 2xl:block">{formattedDateTime}</p>
        <button type="button" onClick={() => setPaletteOpen(true)} className="hidden h-10 w-56 items-center gap-2 rounded-xl border border-violet-100 bg-violet-50/60 px-3 text-left text-sm text-slate-500 transition hover:border-violet-200 hover:bg-white md:flex" aria-haspopup="dialog"><span className="grid size-7 place-items-center rounded-lg bg-white text-violet-500 shadow-sm"><AdminIcon name="search" className="size-3.5" /></span><span className="flex-1">메뉴 및 기능 검색</span><kbd className="rounded border border-violet-100 bg-white px-1.5 py-0.5 text-[10px] text-violet-400">Ctrl K</kbd></button>
        <button type="button" disabled title="기능 연결 안 됨" className="hidden h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-3.5 text-xs font-semibold text-white shadow-md shadow-violet-200 disabled:cursor-not-allowed disabled:opacity-60 sm:flex"><AdminIcon name="sparkles" className="size-4" />빠른 실행</button>
        <button type="button" disabled title="알림 연결 안 됨" className="relative grid size-10 place-items-center rounded-xl border border-orange-100 bg-orange-50 text-orange-500 disabled:cursor-not-allowed" aria-label="알림 기능 연결 안 됨"><AdminIcon name="bell" className="size-[18px]" /></button>
        <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 xl:flex"><div className="text-right"><p className="text-[11px] font-bold text-slate-800">{roleLabel}</p><p className="text-[10px] text-slate-400">{centerLabel ?? "본사 운영 범위"}</p></div><span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 text-xs font-bold text-white">BA</span></div>
      </div>
    </header>
    {paletteOpen ? <div className="fixed inset-0 z-[70] grid place-items-start bg-slate-950/55 px-4 pt-[12vh] backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPaletteOpen(false); }}><section role="dialog" aria-modal="true" aria-label="커맨드 센터 메뉴 검색" className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0d1528] shadow-2xl shadow-slate-950/50"><div className="flex items-center gap-3 border-b border-white/8 px-4"><AdminIcon name="command" className="size-5 text-violet-300" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} aria-label="메뉴 및 기능 검색" placeholder="연결된 커맨드 센터 기능을 검색하세요" className="h-14 min-h-0 flex-1 rounded-none border-0 bg-transparent px-0 text-sm text-white outline-none placeholder:text-slate-600" /><button type="button" onClick={() => setPaletteOpen(false)} className="text-xs text-slate-500">닫기</button></div><div className="p-2"><p className="px-3 py-2 text-[10px] font-semibold tracking-widest text-slate-600">이동 가능한 메뉴</p>{filteredItems.map((item) => <Link key={item.id} href={routeBase === "/command" ? item.href : item.href.replace(/^\/command/, routeBase)} onClick={() => setPaletteOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><AdminIcon name={item.icon} className="size-4" />{item.label}<AdminIcon name="arrow" className="ml-auto size-4 text-slate-600" /></Link>)}{filteredItems.length === 0 ? <p className="px-3 py-6 text-center text-xs text-slate-500">일치하는 연결 메뉴가 없습니다.</p> : null}</div></section></div> : null}
  </>;
}
