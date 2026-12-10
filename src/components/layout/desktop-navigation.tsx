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
    <nav aria-label="주요 메뉴" className="hidden min-w-0 xl:block">
      <ul className="flex items-center justify-center gap-0.5 2xl:gap-1.5">
        {mainNavigation.map((item) => {
          const isCurrent = isCurrentPath(pathname, item.href);

          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
                className={`interactive-button block whitespace-nowrap rounded-lg px-1.5 py-2 text-[11.5px] font-semibold xl:px-2 xl:text-[12.5px] 2xl:px-2.5 2xl:text-sm ${
                  "emphasis" in item && item.emphasis === "primary"
                    ? "bg-brand-gradient text-white shadow-sm hover:shadow-md"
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
    </nav>
  );
}
