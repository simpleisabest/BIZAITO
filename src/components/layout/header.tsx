import type { ReactNode } from "react";

import { Container } from "@/components/ui";

import { DesktopNavigation } from "./desktop-navigation";
import { Logo } from "./logo";
import { MobileNavigation } from "./mobile-navigation";

export type HeaderProps = {
  actions?: ReactNode;
};

export function Header({ actions }: HeaderProps) {
  return (
    <header className="relative z-20 border-b border-border bg-surface">
      <Container className="flex min-h-16 items-center gap-4 py-2">
        <Logo />
        <div className="hidden flex-1 md:block">
          <DesktopNavigation />
        </div>
        <div className="ml-auto hidden shrink-0 items-center gap-2 md:flex">
          {actions}
        </div>
        <div className="ml-auto md:hidden">
          <MobileNavigation />
        </div>
      </Container>
    </header>
  );
}
