"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

const primaryNavigation = [
  ["홈", "/my", "home"], ["AI 비즈니스", "/tools", "spark"], ["콘텐츠 제작", "/my/content", "edit"],
  ["쇼츠 스튜디오", "/my/shorts", "play"], ["마케팅", "/my/marketing", "megaphone"], ["자동화", "/my/automation", "automation"],
  ["DB & 데이터", "/my/data", "database"], ["비즈니스 빌더", "/my/business", "briefcase"], ["교육", "/academy", "academy"], ["파트너", "/pro", "people"],
] as const;

const secondaryNavigation = [
  ["내 프로젝트", "/projects", "folder"], ["사용량", "/my/credits", "chart"], ["설정", "/my/settings", "settings"],
] as const;

export function MemberWorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[#f7f9fc] text-[#18243a]">
      <header className="fixed inset-x-0 top-0 z-50 flex h-[72px] items-center border-b border-[#e6eaf0] bg-white px-4 md:px-6">
        <Link href="/" aria-label="BIZAITO 홈" className="relative block h-14 w-44 shrink-0 rounded-md">
          <Image src="/bizaito-logo.png" alt="BIZAITO" width={1536} height={1024} priority className="size-full object-contain" />
        </Link>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <HeaderAction href="/search" label="검색" icon="search" />
          <HeaderAction href="/my/notifications" label="알림" icon="bell" badge />
          <HeaderAction href="/legal" label="도움말" icon="help" />
          <Link href="/my/profile" className="ml-1 flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-[#315dff] to-[#7a42e8] text-xs font-extrabold text-white" aria-label="사용자 프로필">BA</Link>
          <button type="button" onClick={() => setMobileOpen((value) => !value)} className="ml-1 grid size-11 place-items-center rounded-xl border border-[#e6eaf0] text-[#18243a] md:hidden" aria-label="메뉴 열기" aria-expanded={mobileOpen}><Icon name={mobileOpen ? "close" : "menu"} /></button>
        </div>
      </header>

      {mobileOpen ? <button type="button" className="fixed inset-0 z-30 bg-slate-950/20 md:hidden" aria-label="메뉴 닫기" onClick={() => setMobileOpen(false)} /> : null}
      <aside className={`fixed bottom-0 left-0 top-[72px] z-40 w-60 border-r border-[#e6eaf0] bg-[#f4f7fc] px-3 py-5 transition-transform md:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <nav aria-label="BIZAITO 워크스페이스 메뉴" className="flex h-full flex-col overflow-y-auto">
          <NavList items={primaryNavigation} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          <div className="my-4 border-t border-[#dce4f2]" />
          <NavList items={secondaryNavigation} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          <div className="mt-auto rounded-2xl border border-[#dce4f2] bg-white/80 p-4 shadow-[0_6px_20px_rgba(18,58,140,.05)]">
            <p className="text-[10px] font-extrabold tracking-[.14em] text-[#7a42e8]">BIZAITO WORKSPACE</p>
            <p className="mt-1 text-sm font-bold text-[#18243a]">실행을 위한 AI</p>
            <p className="mt-1 text-xs leading-5 text-[#697386]">아이디어를 실제 비즈니스 결과로 연결하세요.</p>
          </div>
        </nav>
      </aside>
      <main className="min-w-0 pt-[72px] md:pl-60">{children}</main>
    </div>
  );
}

function NavList({ items, pathname, onNavigate }: { items: readonly (readonly [string, string, string])[]; pathname: string; onNavigate: () => void }) {
  return <ul className="space-y-1">{items.map(([label, href, icon]) => { const active = href === "/my" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`); return <li key={`${label}-${href}`}><Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition ${active ? "bg-[linear-gradient(90deg,rgba(49,93,255,.10),rgba(122,66,232,.08))] font-bold text-[#234fc7] before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-[#315dff]" : "font-medium text-[#697386] hover:bg-white/75 hover:text-[#123a8c]"}`}><span className={`grid size-8 place-items-center rounded-lg ${active ? "bg-white/70 text-[#315dff]" : "text-[#8290a8]"}`}><Icon name={icon} /></span>{label}</Link></li>; })}</ul>;
}

function HeaderAction({ href, label, icon, badge = false }: { href: string; label: string; icon: string; badge?: boolean }) { return <Link href={href} aria-label={label} className="relative grid size-10 place-items-center rounded-xl text-[#697386] transition hover:bg-[#f4f7fc] hover:text-[#315dff]"><Icon name={icon} />{badge ? <span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#ff7a18]" /> : null}</Link>; }

function Icon({ name }: { name: string }) { const paths: Record<string, ReactNode> = { home:<><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>, spark:<path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z"/>, edit:<><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13 7 4 4"/></>, play:<><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/></>, megaphone:<><path d="M4 11v3l11 4V7L4 11Z"/><path d="M7 15v4"/></>, automation:<><path d="M7 7h10l-2-2M17 17H7l2 2"/><path d="M19 9a7 7 0 0 1 0 6M5 15a7 7 0 0 1 0-6"/></>, database:<><ellipse cx="12" cy="5" rx="7" ry="3"/><path d="M5 5v6c0 4 14 4 14 0V5M5 11v6c0 4 14 4 14 0v-6"/></>, briefcase:<><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 12h18"/></>, academy:<><path d="m3 9 9-5 9 5-9 5-9-5Z"/><path d="M7 12v4c3 2 7 2 10 0v-4"/></>, people:<><circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 2-7 6-7s6 3 6 7M16 6a3 3 0 0 1 0 6M17 14c2 .5 4 2.5 4 6"/></>, folder:<path d="M3 6h7l2 2h9v11H3V6Z"/>, chart:<><path d="M4 20V10M10 20V5M16 20v-7M22 20H2"/></>, settings:<><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.5-2.4 1a8 8 0 0 0-1.7-1L14.5 3h-5L9 6a8 8 0 0 0-1.7 1L5 6 3 9.5 5.1 11a7 7 0 0 0 0 2L3 14.5 5 18l2.3-1a8 8 0 0 0 1.7 1l.5 3h5l.5-3a8 8 0 0 0 1.7-1l2.3 1 2-3.5-2.1-1.5a7 7 0 0 0 .1-1Z"/></>, search:<><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></>, bell:<><path d="M6 17h12l-1.5-2v-4a4.5 4.5 0 0 0-9 0v4L6 17ZM10 20h4"/></>, help:<><circle cx="12" cy="12" r="9"/><path d="M9.8 9a2.4 2.4 0 1 1 3.7 2c-1 .6-1.5 1-1.5 2M12 17h.01"/></>, menu:<path d="M4 7h16M4 12h16M4 17h16"/>, close:<path d="m6 6 12 12M18 6 6 18"/> }; return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-[18px]">{paths[name]}</svg>; }
