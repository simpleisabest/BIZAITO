"use client";

import { useState, type ReactNode } from "react";

import { AdminHeader } from "@/components/admin/admin-header";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import type { AdminNavigationGroup } from "@/config/admin/navigation";

export function AdminShell({ children, navigation, roleLabel, centerLabel, routeBase = "/admin" }: { children: ReactNode; navigation: readonly AdminNavigationGroup[]; roleLabel: string; centerLabel: string | null; routeBase?: "/admin" | "/admin-preview" }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-neutral-50 text-neutral-950">
      <a href="#admin-main" className="fixed left-4 top-3 z-[100] inline-flex min-h-11 -translate-y-20 items-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950 shadow-xl transition focus:translate-y-0">본문으로 건너뛰기</a>
      <AdminSidebar navigation={navigation} roleLabel={roleLabel} centerLabel={centerLabel} collapsed={collapsed} mobileOpen={mobileOpen} routeBase={routeBase} onCloseMobile={() => setMobileOpen(false)} onToggleCollapsed={() => setCollapsed((value) => !value)} />
      <div className={`min-h-dvh transition-[padding] duration-200 ${collapsed ? "lg:pl-20" : "lg:pl-72"}`}>
        <AdminHeader navigation={navigation} roleLabel={roleLabel} centerLabel={centerLabel} routeBase={routeBase} onOpenMobile={() => setMobileOpen(true)} />
        <main id="admin-main" tabIndex={-1} className="min-w-0 px-4 py-6 sm:px-6 xl:px-8 xl:py-8">{children}</main>
      </div>
    </div>
  );
}
