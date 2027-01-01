"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ChongmunimLanguageButton } from "./language-button";
import { ChongmunimShareButton } from "./share-button";

/**
 * 「최고예요 총무님」 머리말 표준 — [로고 최고예요 총무님] · [언어] · [공유].
 * 그 아래 얇은 탭 한 줄로 체험 대시보드 · 5종 비교 · 요금 안내를 오간다.
 */
export function ChongmunimHeader() {
  const pathname = usePathname() ?? "";
  const isHome = pathname === "/chongmunim" || pathname === "/chongmunim/";
  const isSeries = pathname.startsWith("/chongmunim/series");
  const isPricing = pathname.startsWith("/chongmunim/pricing");

  return (
    <header className="cm-header">
      <div className="cm-header__inner">
        <Link aria-label="최고예요 총무님 홈" className="cm-logo" href="/chongmunim">
          <span className="cm-logo__text">최고예요 총무님</span>
          <span className="cm-logo__sub">Powered by BIZAITO</span>
        </Link>
        <div className="cm-header__actions">
          <ChongmunimLanguageButton />
          <ChongmunimShareButton />
        </div>
      </div>
      <nav aria-label="최고예요 총무님 안내" className="cm-tabs">
        <Link aria-current={isHome ? "page" : undefined} href="/chongmunim">
          체험 대시보드
        </Link>
        <Link aria-current={isSeries ? "page" : undefined} href="/chongmunim/series">
          5종 비교
        </Link>
        <Link aria-current={isPricing ? "page" : undefined} href="/chongmunim/pricing">
          요금 안내
        </Link>
      </nav>
    </header>
  );
}
