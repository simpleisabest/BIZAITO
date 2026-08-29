"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { AdminIcon } from "@/components/admin/admin-icon";
import type { AdminNavigationGroup } from "@/config/admin/navigation";

const pageNames: Record<string, string> = { "/admin": "Executive Overview", "/admin/campaigns": "AI Campaign Studio" };

export function AdminHeader({ navigation, roleLabel, centerLabel, onOpenMobile }: { navigation: readonly AdminNavigationGroup[]; roleLabel: string; centerLabel: string | null; onOpenMobile: () => void }) {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pageTitle = pageNames[pathname] ?? "Command Center";
  const connectedItems = useMemo(() => navigation.flatMap((group) => group.items).filter((item) => item.availability === "connected"), [navigation]);
  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return normalizedQuery
      ? connectedItems.filter((item) => item.label.toLowerCase().includes(normalizedQuery))
      : connectedItems;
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

  return (
    <>
      <header className="sticky top-0 z-30 flex h-20 items-center gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-6 xl:px-8">
        <button type="button" onClick={onOpenMobile} className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden" aria-label="관리자 메뉴 열기"><AdminIcon name="menu" className="size-5" /></button>
        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Command Center / {pathname === "/admin" ? "Overview" : pageTitle}</p>
          <h1 className="truncate text-base font-bold tracking-tight text-slate-950 sm:text-lg">{pageTitle}</h1>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={() => setPaletteOpen(true)} className="hidden h-10 w-64 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-left text-sm text-slate-400 transition hover:border-slate-300 hover:bg-white md:flex" aria-haspopup="dialog"><AdminIcon name="search" className="size-4" /><span className="flex-1">Search commands</span><kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">⌘ K</kbd></button>
          <button type="button" disabled title="Not connected" className="hidden h-10 items-center gap-2 rounded-xl bg-slate-950 px-3.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-55 sm:flex"><AdminIcon name="sparkles" className="size-4" />Quick action</button>
          <button type="button" disabled title="Notifications are not connected" className="relative grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-500 disabled:cursor-not-allowed" aria-label="알림 — 연결되지 않음"><AdminIcon name="bell" className="size-[18px]" /></button>
          <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 xl:flex">
            <div className="text-right"><p className="text-[11px] font-bold text-slate-800">{roleLabel}</p><p className="text-[10px] text-slate-400">{centerLabel ?? "HQ scope"}</p></div>
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 text-xs font-bold text-white">BA</span>
          </div>
        </div>
      </header>

      {paletteOpen ? (
        <div className="fixed inset-0 z-[70] grid place-items-start bg-slate-950/55 px-4 pt-[12vh] backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPaletteOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-label="Command palette" className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0d1528] shadow-2xl shadow-slate-950/50">
            <div className="flex items-center gap-3 border-b border-white/8 px-4"><AdminIcon name="command" className="size-5 text-violet-300" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} aria-label="명령 검색" placeholder="Navigate to a connected admin area…" className="h-14 min-h-0 flex-1 rounded-none border-0 bg-transparent px-0 text-sm text-white outline-none placeholder:text-slate-600" /><button type="button" onClick={() => setPaletteOpen(false)} className="text-xs text-slate-500">ESC</button></div>
            <div className="p-2"><p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-slate-600">Available destinations</p>{filteredItems.map((item) => <Link key={item.id} href={item.href} onClick={() => setPaletteOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><AdminIcon name={item.icon} className="size-4" />{item.label}<AdminIcon name="arrow" className="ml-auto size-4 text-slate-600" /></Link>)}{filteredItems.length === 0 ? <p className="px-3 py-6 text-center text-xs text-slate-500">No connected destination matches.</p> : null}</div>
          </section>
        </div>
      ) : null}
    </>
  );
}
