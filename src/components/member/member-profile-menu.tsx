"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const profileLinks = [["내 정보", "/my/profile"], ["회원등급", "/my/account"], ["내 작업", "/projects"], ["설정", "/my/settings"], ["도움말", "/ko/help"]] as const;

export function MemberProfileMenu() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!open) return;
    firstLinkRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); triggerRef.current?.focus(); } };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);
  return <div className="relative">
    <button ref={triggerRef} type="button" onClick={() => setOpen((value) => !value)} aria-label="회원 메뉴 열기" aria-haspopup="menu" aria-expanded={open} className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-[#315dff] to-[#7a42e8] text-xs font-extrabold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">BA</button>
    {open ? <><button type="button" aria-label="회원 메뉴 닫기" onClick={() => setOpen(false)} className="fixed inset-0 z-[70] bg-transparent" /><div role="menu" aria-label="회원 메뉴" className="fixed inset-x-3 top-16 z-[71] rounded-2xl border border-border bg-surface p-2 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-56">
      {profileLinks.map(([label, href], index) => <Link ref={index === 0 ? firstLinkRef : undefined} key={href} role="menuitem" href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{label}</Link>)}
      <div className="my-1 border-t border-border" />
      <form action="/auth/logout" method="post"><button role="menuitem" type="submit" className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm font-semibold text-danger hover:bg-danger-soft">로그아웃</button></form>
    </div></> : null}
  </div>;
}
