"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";

import { mainNavigation } from "@/config/navigation";

import { GlobalLanguagePicker } from "./global-language-picker";
import { SHOW_LANGUAGE_SELECTOR } from "@/config/features";

function isCurrentPath(pathname: string, href: string) {
  return href === "/" ? pathname === href : pathname.startsWith(`${href}/`) || pathname === href;
}

export type MobileNavigationProps = {
  actions?: ReactNode;
};

export function MobileNavigation({ actions }: MobileNavigationProps) {
  const pathname = usePathname();
  // 다른 경로로 이동하면(state.path !== pathname) 메뉴를 자동으로 닫는다. effect 없이 파생시킨다.
  const [menu, setMenu] = useState({ path: pathname, open: false });
  const isOpen = menu.open && menu.path === pathname;
  const triggerRef = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setMenu({ path: pathname, open: false });
  }

  function toggleMenu() {
    setMenu({ path: pathname, open: !isOpen });
  }

  return (
    <div
      className="lg:hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          closeMenu();
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="mobile-navigation-menu"
        aria-label={isOpen ? "메뉴 닫기" : "메뉴 열기"}
        onClick={toggleMenu}
        className="interactive-button inline-flex size-11 items-center justify-center rounded-lg border border-border-strong bg-surface text-foreground hover:bg-surface-subtle"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
          {isOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>

      {isOpen ? (
        <nav
          id="mobile-navigation-menu"
          aria-label="모바일 주요 메뉴"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-surface shadow-md"
        >
          <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6">
            {actions ? (
              <div className="mb-4 flex items-center gap-2 border-b border-border pb-4">
                {actions}
              </div>
            ) : null}
            {SHOW_LANGUAGE_SELECTOR ? (
              <div className="mb-4 rounded-xl border border-border bg-surface-subtle p-3">
                <p className="text-[11px] font-bold tracking-[0.14em] text-text-muted">Language · 언어</p>
                <div className="mt-2">
                  <GlobalLanguagePicker variant="menu" />
                </div>
              </div>
            ) : null}
            <ul className="grid gap-1">
            {mainNavigation.map((item) => {
              const isCurrent = isCurrentPath(pathname, item.href);

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={closeMenu}
                    className={`interactive-button block rounded-lg px-3 py-3 text-sm font-semibold ${
                      "emphasis" in item && item.emphasis === "primary"
                        ? "bg-brand-gradient text-white shadow-sm"
                        : isCurrent
                        ? "bg-primary-soft text-primary"
                        : "text-text-secondary hover:bg-surface-subtle hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            </ul>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
