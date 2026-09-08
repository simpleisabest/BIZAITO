"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { mainNavigation, navigationHrefForPath } from "@/config/navigation";

const compactNavigationIds = new Set(["community", "market", "news"]);

function isCurrentPath(pathname: string, href: string) {
  return href === "/" ? pathname === href : pathname.startsWith(`${href}/`) || pathname === href;
}

export function DesktopNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="주요 메뉴" className="hidden min-w-0 lg:block">
      <ul className="flex items-center justify-center gap-1 xl:gap-1.5">
        {mainNavigation.map((item) => {
          const href = navigationHrefForPath(pathname, item);
          const isCurrent = isCurrentPath(pathname, href);

          return (
            <li key={item.id}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={`interactive-button block whitespace-nowrap rounded-lg px-2 py-2 text-xs font-semibold xl:px-2.5 xl:text-sm ${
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
    </nav>
  );
}

export function CompactDesktopNavigation() {
  const pathname = usePathname();
  const items = mainNavigation.filter((item) => compactNavigationIds.has(item.id));

  return (
    <nav aria-label="주요 메뉴 바로가기" className="min-w-0">
      <ul className="flex items-center gap-1">
        {items.map((item) => {
          const href = navigationHrefForPath(pathname, item);
          const isCurrent = isCurrentPath(pathname, href);
          const label = item.id === "community" ? "BIZ" : item.label;

          return (
            <li key={item.id}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={`interactive-button inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-lg px-2.5 text-sm font-semibold ${
                  isCurrent
                    ? "bg-neutral-100 text-neutral-950"
                    : "text-text-secondary hover:bg-neutral-100 hover:text-neutral-950"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
