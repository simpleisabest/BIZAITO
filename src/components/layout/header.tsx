"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Container } from "@/components/ui";
import { ContextHelpLink } from "@/components/help/context-help-link";
import { MemberProfileMenu } from "@/components/member/member-profile-menu";
import { SmartLauncher } from "@/components/member/smart-launcher";
import { createClient } from "@/lib/supabase/client";

import { CompactDesktopNavigation, DesktopNavigation } from "./desktop-navigation";
import { Logo } from "./logo";
import { MobileNavigation } from "./mobile-navigation";
import { LanguageSelector } from "./language-selector";

export type HeaderProps = {
  initialIsAuthenticated: boolean;
};

export function Header({ initialIsAuthenticated }: HeaderProps) {
  const pathname = usePathname();
  const supabase = useMemo(() => createClient(), []);
  const [isAuthenticated, setIsAuthenticated] = useState(initialIsAuthenticated);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange(() => {
      queueMicrotask(() => { void supabase.auth.getUser().then(({ data: userData }) => setIsAuthenticated(Boolean(userData.user))); });
    });
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active) setIsAuthenticated(Boolean(data.user));
    });
    return () => {
      active = false;
    };
  }, [pathname, supabase]);

  const actions = isAuthenticated ? <MemberAuthAction /> : undefined;
  const isGuest = !isAuthenticated;
  const isQuestionFirstHome = pathname === "/";

  if (isQuestionFirstHome) {
    if (!isAuthenticated) return null;
    return (
      <header className="relative z-20 bg-white">
        <Container className="flex min-h-14 items-center justify-end gap-2 py-1.5">
          <MemberAuthAction />
        </Container>
      </header>
    );
  }

  return (
    <header className="relative z-20 border-b border-border bg-surface">
      <Container className="flex min-h-16 min-w-0 items-center gap-1.5 py-1.5 sm:gap-4 sm:py-2">
        <Logo />
        <div className="hidden flex-1 min-[1720px]:block">
          <DesktopNavigation />
        </div>
        <div className="hidden min-w-0 flex-1 items-center justify-end gap-1 lg:flex min-[1720px]:hidden">
          <CompactDesktopNavigation />
          <MobileNavigation triggerLabel="전체 메뉴" actions={isGuest ? <><ContextHelpLink className="w-full" />{isQuestionFirstHome ? null : <GuestAuthActions mobile />}</> : undefined} />
        </div>
        <div
          className={`ml-auto shrink-0 items-center gap-2 ${isGuest ? "hidden min-[1720px]:flex" : "flex"}`}
        >
          <div className="hidden sm:block">
            <LanguageSelector pathname={pathname} />
          </div>
          <ContextHelpLink compact />
          {actions ?? (isQuestionFirstHome ? null : <GuestAuthActions />)}
        </div>
        <div className={isGuest ? "ml-auto lg:hidden" : "hidden"}>
          <MobileNavigation actions={isGuest ? <><ContextHelpLink className="w-full" />{isQuestionFirstHome ? null : <GuestAuthActions mobile />}</> : undefined} />
        </div>
      </Container>
    </header>
  );
}

function MemberAuthAction() {
  return <><SmartLauncher /><MemberProfileMenu /></>;
}

function GuestAuthActions({ mobile = false, showSignup = true }: { mobile?: boolean; showSignup?: boolean }) {
  const widthClassName = mobile ? "flex-1" : "";

  return (
    <>
      <Link
        href="/login"
        className={`interactive-button inline-flex min-h-10 items-center justify-center rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${widthClassName}`}
      >
        로그인
      </Link>
      {showSignup ? <Link
        href="/signup"
        className={`interactive-button inline-flex min-h-10 items-center justify-center rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white hover:border-primary-hover hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${widthClassName}`}
      >
        회원가입
      </Link> : null}
    </>
  );
}
