"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [["홈", "/my", "⌂"], ["AI", "/tools", "✦"], ["마켓", "/market", "◇"], ["성장", "/academy", "↗"], ["MY", "/my/account", "○"]] as const;

export function MemberBottomNavigation() {
  const pathname = usePathname();
  return <nav aria-label="회원 모바일 주요 메뉴" className="fixed inset-x-3 bottom-3 z-30 rounded-2xl border border-slate-200 bg-white/95 p-1.5 shadow-[0_12px_40px_rgba(15,23,42,.16)] backdrop-blur lg:hidden"><ul className="grid grid-cols-5">{items.map(([label, href, icon]) => { const active = href === "/my" ? pathname === href : pathname.startsWith(href); return <li key={label}><Link href={href} aria-current={active ? "page" : undefined} className={`flex min-h-12 flex-col items-center justify-center rounded-xl text-[10px] font-bold ${active ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"}`}><span aria-hidden="true" className="text-lg leading-none">{icon}</span><span className="mt-1">{label}</span></Link></li>; })}</ul></nav>;
}
