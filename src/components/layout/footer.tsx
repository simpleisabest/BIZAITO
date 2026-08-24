import Link from "next/link";

import { Container } from "@/components/ui";
import { footerNavigation } from "@/config/navigation";

import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <Container className="grid gap-10 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:py-12">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 font-semibold text-foreground">From AI to Business</p>
          <p className="mt-1 text-sm text-text-secondary">AI를 비즈니스로</p>
          <p className="mt-5 border-t border-border pt-4 text-sm text-text-muted">
            BIZAITO AI Business Platform
          </p>
        </div>

        <nav aria-label="푸터 메뉴" className="grid grid-cols-2 gap-8 sm:justify-self-end sm:gap-16">
          {footerNavigation.map((group) => (
            <div key={group.label}>
              <h2 className="text-sm font-bold text-foreground">{group.label}</h2>
              <ul className="mt-4 space-y-3">
                {group.items.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-11 items-center rounded text-sm text-text-secondary hover:text-primary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </Container>
    </footer>
  );
}
