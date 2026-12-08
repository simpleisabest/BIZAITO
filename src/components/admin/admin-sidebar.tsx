"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { AdminIcon } from "@/components/admin/admin-icon";
import type { AdminNavigationGroup } from "@/config/admin/navigation";

type AdminSidebarProps = Readonly<{
  navigation: readonly AdminNavigationGroup[];
  roleLabel: string;
  centerLabel: string | null;
  collapsed: boolean;
  mobileOpen: boolean;
  routeBase: "/command" | "/admin-preview";
  onCloseMobile: () => void;
  onToggleCollapsed: () => void;
}>;

export function AdminSidebar({ navigation, roleLabel, centerLabel, collapsed, mobileOpen, routeBase, onCloseMobile, onToggleCollapsed }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen ? <button type="button" className="fixed inset-0 z-40 rounded-none bg-slate-950/70 backdrop-blur-sm lg:hidden" aria-label="커맨드 센터 메뉴 닫기" onClick={onCloseMobile} /> : null}
      <aside className={`fixed inset-y-0 left-0 z-50 flex border-r border-indigo-300/15 bg-[#151d3a] text-slate-100 shadow-2xl shadow-indigo-950/20 transition-[width,transform] duration-200 ${collapsed ? "lg:w-20" : "lg:w-72"} w-[18rem] ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`} aria-label="커맨드 센터 주 메뉴">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-20 items-center gap-3 border-b border-indigo-300/15 px-5">
            <div className={`relative h-11 shrink-0 ${collapsed ? "w-14 lg:w-16" : "w-32 sm:w-36"}`}>
              <Image src="/bizaito-logo-transparent.png" alt="BIZAITO" width={1301} height={479} priority className="size-full object-contain" />
            </div>
            <button type="button" onClick={onCloseMobile} className="ml-auto grid size-10 place-items-center text-slate-400 hover:text-white lg:hidden" aria-label="커맨드 센터 메뉴 닫기"><AdminIcon name="close" className="size-5" /></button>
          </div>

          <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-5" aria-label="커맨드 센터 메뉴">
            {navigation.map((group) => (
              <section className="mb-5" key={group.label} aria-labelledby={`nav-${group.label.toLowerCase()}`}>
                <h2 id={`nav-${group.label.toLowerCase()}`} className={`mb-2 px-3 text-[10px] font-semibold tracking-[0.16em] text-indigo-200/55 ${collapsed ? "lg:sr-only" : ""}`}>{group.label}</h2>
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const href = routeBase === "/command" ? item.href : item.href.replace(/^\/command/, routeBase);
                    const active = href === routeBase ? pathname === href : pathname.startsWith(href);
                    const content = <><span className={`grid size-8 shrink-0 place-items-center rounded-xl ${item.priority === "primary" ? "bg-gradient-to-br from-emerald-300/16 to-blue-400/14 text-emerald-200" : active ? "bg-violet-300/20 text-violet-100" : "bg-blue-300/[.08] text-blue-200/70"}`}><AdminIcon name={item.icon} className="size-4" /></span><span className={`min-w-0 flex-1 whitespace-normal break-keep ${collapsed ? "lg:sr-only" : ""}`}>{item.label}</span>{item.availability === "coming_soon" ? <span className={`rounded-full border border-violet-300/15 bg-violet-400/[.08] px-1.5 py-0.5 text-[8px] font-bold text-violet-200/75 ${collapsed ? "lg:hidden" : ""}`}>준비 중</span> : null}</>;

                    return (
                      <li key={item.id}>
                        {item.availability === "connected" ? (
                          <Link href={href} onClick={onCloseMobile} aria-current={active ? "page" : undefined} title={collapsed ? item.label : undefined} className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 ${active ? "bg-gradient-to-r from-blue-500/25 via-violet-500/22 to-fuchsia-400/10 text-white ring-1 ring-inset ring-violet-300/25" : "text-slate-300 hover:bg-indigo-300/[.08] hover:text-white"}`}>{content}</Link>
                        ) : (
                          <span aria-disabled="true" title={`${item.label} — 준비 중`} className={`flex min-h-11 cursor-not-allowed items-center gap-3 rounded-xl px-2.5 text-[13px] font-medium ${item.priority === "primary" ? "border border-blue-300/15 bg-gradient-to-r from-emerald-400/[.07] to-blue-500/[.07] text-emerald-100/85" : "text-slate-300/70"}`}>{content}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </nav>

          <div className="border-t border-indigo-300/15 p-3">
            <div className={`rounded-2xl border border-indigo-200/15 bg-indigo-200/[.08] p-3 ${collapsed ? "lg:px-2" : ""}`}>
              <div className="flex items-center gap-3">
                <span className="relative grid size-9 shrink-0 place-items-center rounded-xl bg-indigo-300/15 text-xs font-bold text-indigo-100"><span className="absolute right-0 top-0 size-2 rounded-full bg-blue-300 ring-2 ring-[#151d3a]" />BA</span>
                <div className={`min-w-0 flex-1 ${collapsed ? "lg:hidden" : ""}`}>
                  <p className="truncate text-xs font-semibold text-white">{roleLabel}</p>
                  <p className="whitespace-normal break-keep text-[11px] leading-4 text-indigo-200/60">{centerLabel ?? "BIZAITO 본사 · 센터 범위 없음"}</p>
                </div>
              </div>
              <div className={`mt-3 flex gap-2 ${collapsed ? "lg:hidden" : ""}`}>
                <span className="flex flex-1 items-center gap-2 text-[11px] text-slate-500"><span className="size-1.5 rounded-full bg-slate-500" />시스템 미연결</span>
                <form action="/auth/logout" method="post"><button type="submit" className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-white/5 hover:text-white" aria-label="로그아웃"><AdminIcon name="logout" className="size-4" /></button></form>
              </div>
            </div>
            <button type="button" onClick={onToggleCollapsed} className="mt-2 hidden min-h-9 w-full items-center justify-center gap-2 rounded-xl text-xs text-slate-600 hover:bg-white/5 hover:text-slate-300 lg:flex" aria-label={collapsed ? "사이드바 펼치기" : "사이드바 접기"} aria-expanded={!collapsed}><AdminIcon name="chevron" className={`size-4 transition-transform ${collapsed ? "rotate-90" : "-rotate-90"}`} /><span className={collapsed ? "sr-only" : ""}>{collapsed ? "펼치기" : "사이드바 접기"}</span></button>
          </div>
        </div>
      </aside>
    </>
  );
}
