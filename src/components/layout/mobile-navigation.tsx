"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";

import { mainNavigation, navigationHrefForPath } from "@/config/navigation";

function isCurrentPath(pathname: string, href: string) {
  return href === "/" ? pathname === href : pathname.startsWith(`${href}/`) || pathname === href;
}

export type MobileNavigationProps = {
  actions?: ReactNode;
  triggerLabel?: string;
};

export function MobileNavigation({ actions, triggerLabel }: MobileNavigationProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <div
      className="min-[1720px]:hidden"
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
        aria-label={isOpen ? "메뉴 닫기" : triggerLabel ?? "메뉴 열기"}
        onClick={() => setIsOpen((current) => !current)}
        className={`interactive-button inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border-strong bg-surface text-foreground hover:bg-surface-subtle ${triggerLabel ? "px-3" : "size-11"}`}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
          {isOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
        {triggerLabel ? <span className="text-sm font-semibold">{triggerLabel}</span> : null}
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
            <ul className="grid gap-1">
            {mainNavigation.map((item) => {
              const href = navigationHrefForPath(pathname, item);
              const isCurrent = isCurrentPath(pathname, href);

              return (
                <li key={item.id}>
                  <Link
                    href={href}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={closeMenu}
                    className={`interactive-button block rounded-lg px-3 py-3 text-sm font-semibold ${
                      "emphasis" in item && item.emphasis === "primary"
                        ? "bg-neutral-950 text-white"
                        : isCurrent
                        ? "bg-neutral-100 text-neutral-950"
                        : "text-text-secondary hover:bg-neutral-100 hover:text-neutral-950"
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
