"use client";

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
  onCloseMobile: () => void;
  onToggleCollapsed: () => void;
}>;

export function AdminSidebar({ navigation, roleLabel, centerLabel, collapsed, mobileOpen, onCloseMobile, onToggleCollapsed }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen ? <button type="button" className="fixed inset-0 z-40 rounded-none bg-slate-950/70 backdrop-blur-sm lg:hidden" aria-label="관리자 메뉴 닫기" onClick={onCloseMobile} /> : null}
      <aside className={`fixed inset-y-0 left-0 z-50 flex border-r border-white/8 bg-[#0a1020] text-slate-200 shadow-2xl shadow-slate-950/30 transition-[width,transform] duration-200 ${collapsed ? "lg:w-20" : "lg:w-72"} w-[18rem] ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`} aria-label="관리자 주 메뉴">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-20 items-center gap-3 border-b border-white/8 px-5">
            <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-sm font-black text-white shadow-lg shadow-violet-950/30">B</div>
            <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
              <p className="truncate text-sm font-bold tracking-[0.16em] text-white">BIZAITO</p>
              <p className="truncate text-[10px] font-medium tracking-[0.13em] text-slate-500">ADMIN CONTROL CENTER</p>
            </div>
            <button type="button" onClick={onCloseMobile} className="ml-auto grid size-10 place-items-center text-slate-400 hover:text-white lg:hidden" aria-label="관리자 메뉴 닫기"><AdminIcon name="close" className="size-5" /></button>
          </div>

          <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-5" aria-label="Command Center navigation">
            {navigation.map((group) => (
              <section className="mb-5" key={group.label} aria-labelledby={`nav-${group.label.toLowerCase()}`}>
                <h2 id={`nav-${group.label.toLowerCase()}`} className={`mb-2 px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-600 ${collapsed ? "lg:sr-only" : ""}`}>{group.label}</h2>
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const active = item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href);
                    const content = <><AdminIcon name={item.icon} className="size-[18px] shrink-0" /><span className={`min-w-0 flex-1 truncate ${collapsed ? "lg:sr-only" : ""}`}>{item.label}</span>{item.availability === "coming_soon" ? <span className={`rounded-full border border-white/8 px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-slate-500 ${collapsed ? "lg:hidden" : ""}`}>SOON</span> : null}</>;

                    return (
                      <li key={item.id}>
                        {item.availability === "connected" ? (
                          <Link href={item.href} onClick={onCloseMobile} aria-current={active ? "page" : undefined} title={collapsed ? item.label : undefined} className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${active ? "bg-gradient-to-r from-blue-500/18 to-violet-500/10 text-white ring-1 ring-inset ring-blue-400/15" : "text-slate-400 hover:bg-white/[0.045] hover:text-slate-100"}`}>{content}</Link>
                        ) : (
                          <span aria-disabled="true" title={`${item.label} — Coming Soon`} className="flex min-h-10 cursor-not-allowed items-center gap-3 rounded-xl px-3 text-[13px] font-medium text-slate-600">{content}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </nav>

          <div className="border-t border-white/8 p-3">
            <div className={`rounded-2xl border border-white/8 bg-white/[0.025] p-3 ${collapsed ? "lg:px-2" : ""}`}>
              <div className="flex items-center gap-3">
                <span className="relative grid size-9 shrink-0 place-items-center rounded-xl bg-slate-800 text-xs font-bold text-slate-200"><span className="absolute right-0 top-0 size-2 rounded-full bg-slate-500 ring-2 ring-[#111827]" />BA</span>
                <div className={`min-w-0 flex-1 ${collapsed ? "lg:hidden" : ""}`}>
                  <p className="truncate text-xs font-semibold text-white">{roleLabel}</p>
                  <p className="truncate text-[11px] text-slate-500">{centerLabel ?? "BIZAITO HQ · No center scope"}</p>
                </div>
              </div>
              <div className={`mt-3 flex gap-2 ${collapsed ? "lg:hidden" : ""}`}>
                <span className="flex flex-1 items-center gap-2 text-[11px] text-slate-500"><span className="size-1.5 rounded-full bg-slate-500" />System unknown</span>
                <form action="/auth/logout" method="post"><button type="submit" className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-white/5 hover:text-white" aria-label="로그아웃"><AdminIcon name="logout" className="size-4" /></button></form>
              </div>
            </div>
            <button type="button" onClick={onToggleCollapsed} className="mt-2 hidden min-h-9 w-full items-center justify-center gap-2 rounded-xl text-xs text-slate-600 hover:bg-white/5 hover:text-slate-300 lg:flex" aria-label={collapsed ? "사이드바 펼치기" : "사이드바 접기"} aria-expanded={!collapsed}><AdminIcon name="chevron" className={`size-4 transition-transform ${collapsed ? "rotate-90" : "-rotate-90"}`} /><span className={collapsed ? "sr-only" : ""}>{collapsed ? "Expand" : "Collapse sidebar"}</span></button>
          </div>
        </div>
      </aside>
    </>
  );
}

