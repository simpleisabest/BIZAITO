import Link from "next/link";

import { Container } from "@/components/ui";
import { footerNavigation } from "@/config/navigation";

import { Logo } from "./logo";

export function Footer() {
  const serviceNavigation = footerNavigation[0];
  const supportNavigation = footerNavigation[1];

  return (
    <footer className="border-t border-border bg-surface">
      <Container className="grid min-w-0 gap-x-6 gap-y-4 py-6 lg:grid-cols-[11rem_minmax(0,1fr)] lg:items-center lg:py-7">
        <Logo />

        <nav aria-label={serviceNavigation.label} className="min-w-0">
          <ul className="grid grid-cols-2 gap-x-5 gap-y-1 sm:grid-cols-4 md:flex md:flex-wrap md:items-center md:gap-x-6 lg:flex-nowrap lg:justify-between lg:gap-x-4">
            {serviceNavigation.items.map((item) => (
              <li key={item.id} className="min-w-0">
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 min-w-11 max-w-full items-center justify-center rounded px-1 text-sm font-semibold text-text-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={supportNavigation.label} className="min-w-0 lg:col-start-2 lg:row-start-2">
          <ul className="grid grid-cols-2 gap-x-5 gap-y-1 sm:flex sm:flex-wrap sm:items-center sm:gap-x-6">
            {supportNavigation.items.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-10 items-center rounded text-sm text-text-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-border pt-4 lg:col-start-1 lg:row-start-2 lg:border-0 lg:pt-0">
          <p className="text-sm font-semibold text-foreground">From AI to Business</p>
          <p className="mt-0.5 text-xs text-text-secondary">AI를 비즈니스로</p>
          <p className="mt-1 text-xs text-text-muted">BIZAITO AI Business Platform</p>
        </div>
      </Container>
    </footer>
  );
}
