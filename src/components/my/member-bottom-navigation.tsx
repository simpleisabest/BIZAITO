"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const items = [
  ["HOME", "/my", "home"],
  ["BIZ", "/community", "biz"],
  ["BRAIN", "/brain", "brain"],
  ["CHAT", "/my/communication", "chat"],
  ["MY", "/my/profile", "my"],
] as const;

export function MemberBottomNavigation() {
  const pathname = usePathname();
  return <nav aria-label="회원 모바일 주요 메뉴" className="fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-30 rounded-2xl border border-border bg-white/95 p-1.5 shadow-md backdrop-blur lg:hidden"><ul className="grid grid-cols-5">{items.map(([label, href, icon]) => { const active = href === "/my" ? pathname === href : pathname.startsWith(href); const brain = label === "BRAIN"; return <li key={label}><Link href={href} aria-label={label} aria-current={active ? "page" : undefined} className={`flex min-h-12 flex-col items-center justify-center rounded-xl text-[10px] font-semibold ${brain ? "bg-neutral-950 text-white" : active ? "bg-neutral-100 text-neutral-950" : "text-text-muted hover:bg-neutral-50"}`}><NavIcon name={icon} /><span className="mt-1">{label}</span></Link></li>; })}</ul></nav>;
}

function NavIcon({ name }: { name: (typeof items)[number][2] }) {
  const paths = { home: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10", biz: "M4 20V8l8-4 8 4v12M8 20v-6h8v6", brain: "M12 3a4 4 0 0 0-4 4v1a4 4 0 0 0-2 7.5V17a4 4 0 0 0 6 3 4 4 0 0 0 6-3v-1.5A4 4 0 0 0 16 8V7a4 4 0 0 0-4-4Zm0 0v18", chat: "M4 5h16v11H9l-5 4V5Z", my: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" } as const;
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={paths[name]} strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
