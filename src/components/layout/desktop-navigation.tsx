"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { mainNavigation } from "@/config/navigation";

function isCurrentPath(pathname: string, href: string) {
  return href === "/" ? pathname === href : pathname.startsWith(`${href}/`) || pathname === href;
}

export function DesktopNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="주요 메뉴" className="hidden min-w-0 md:block">
      <ul className="flex items-center justify-center gap-1 lg:gap-2">
        {mainNavigation.map((item) => {
          const isCurrent = isCurrentPath(pathname, item.href);

          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
                className={`block rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors lg:px-3 ${
                  isCurrent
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
    </nav>
  );
}
