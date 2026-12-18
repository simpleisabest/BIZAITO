"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Container } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

import { DesktopNavigation } from "./desktop-navigation";
import { Logo } from "./logo";
import { MobileNavigation } from "./mobile-navigation";
import { LanguageSelector } from "./language-selector";
import { ShareButton } from "./share-button";
import { ThemeToggle } from "./theme-toggle";
import { SHOW_LANGUAGE_SELECTOR } from "@/config/features";

export type HeaderProps = {
  initialIsAuthenticated: boolean;
};

export function Header({ initialIsAuthenticated }: HeaderProps) {
  const pathname = usePathname();
  const supabase = useMemo(() => createClient(), []);
  const [isAuthenticated, setIsAuthenticated] = useState(initialIsAuthenticated);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(Boolean(session));
    });
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setIsAuthenticated(Boolean(data.session));
    });
    return () => {
      active = false;
    };
  }, [pathname, supabase]);

  const actions = isAuthenticated ? <MemberAuthAction /> : undefined;
  const isGuest = !isAuthenticated;

  return (
    <header className="relative z-20 border-b border-border bg-surface">
      <Container className="flex min-h-16 min-w-0 items-center gap-1.5 py-1.5 sm:gap-3 sm:py-2 xl:gap-4">
        <Logo />
        <div className="hidden flex-1 xl:block">
          <DesktopNavigation />
        </div>
        <div
          className={`ml-auto shrink-0 items-center gap-2 ${isGuest ? "hidden xl:flex" : "flex"}`}
        >
          {/* 390px 폰에서는 로고·계정·공유·메뉴만으로도 한 줄이 꽉 차서 언어 버튼이 화면을 밀어냈다.
              폰에서는 ☰ 메뉴 안의 언어 선택기를 쓰고, 태블릿(sm)부터 헤더에 함께 보여 준다. */}
          {/* 2026-12-10: 애드센스 승인 전까지 언어·국기 선택기만 숨긴다(코드 보존, 플래그로 복구). */}
          {SHOW_LANGUAGE_SELECTOR ? (
            <div className="hidden sm:block">
              <LanguageSelector pathname={pathname} />
            </div>
          ) : null}
          {actions ?? <GuestAuthActions />}
        </div>
        <div className={isGuest ? "ml-auto shrink-0 xl:ml-0" : "shrink-0"}>
          <ThemeToggle />
        </div>
        <div className="shrink-0">
          <ShareButton />
        </div>
        <div className={isGuest ? "xl:ml-0" : "xl:hidden"}>
          <MobileNavigation actions={isGuest ? <GuestAuthActions mobile /> : undefined} />
        </div>
      </Container>
    </header>
  );
}

function MemberAuthAction() {
  return (
    <Link
      className="interactive-button inline-flex min-h-10 items-center justify-center rounded-lg border border-primary bg-primary px-2 py-2 text-xs font-semibold text-white hover:border-primary-hover hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:px-4 sm:text-sm"
      href="/my"
    >
      MY BIZAITO
    </Link>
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
