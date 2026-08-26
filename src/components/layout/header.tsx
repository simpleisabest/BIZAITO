import type { ReactNode } from "react";
import Link from "next/link";

import { Container } from "@/components/ui";

import { DesktopNavigation } from "./desktop-navigation";
import { Logo } from "./logo";
import { MobileNavigation } from "./mobile-navigation";

export type HeaderProps = {
  actions?: ReactNode;
};

export function Header({ actions }: HeaderProps) {
  const isGuest = actions === undefined;

  return (
    <header className="relative z-20 border-b border-border bg-surface">
      <Container className="flex min-h-16 min-w-0 items-center gap-2 py-2 sm:gap-4">
        <Logo />
        <div className="hidden flex-1 lg:block">
          <DesktopNavigation />
        </div>
        <div
          className={`ml-auto shrink-0 items-center gap-2 ${isGuest ? "hidden lg:flex" : "flex"}`}
        >
          {actions ?? <GuestAuthActions />}
        </div>
        <div className={isGuest ? "ml-auto lg:ml-0" : "lg:hidden"}>
          <MobileNavigation actions={isGuest ? <GuestAuthActions mobile /> : undefined} />
        </div>
      </Container>
    </header>
  );
}

function GuestAuthActions({ mobile = false }: { mobile?: boolean }) {
  const widthClassName = mobile ? "flex-1" : "";

  return (
    <>
      <Link
        href="/login"
        className={`interactive-button inline-flex min-h-10 items-center justify-center rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${widthClassName}`}
      >
        로그인
      </Link>
      <Link
        href="/signup"
        className={`interactive-button inline-flex min-h-10 items-center justify-center rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white hover:border-primary-hover hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${widthClassName}`}
      >
        회원가입
      </Link>
    </>
  );
}
