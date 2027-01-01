"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import { TopBanner } from "./top-banner";

type RouteAwareShellProps = Readonly<{
  children: ReactNode;
  header: ReactNode;
  search: ReactNode;
  footer: ReactNode;
  assistant: ReactNode;
}>;

export function RouteAwareShell({
  children,
  header,
  search,
  footer,
  assistant,
}: RouteAwareShellProps) {
  const pathname = usePathname();
  // /en · /ja 처럼 첫 칸이 2자리 언어 코드면 그 언어로 배너를 띄운다.
  // (/news·/store 같은 일반 경로는 한국어로 본다.)
  const firstSegment = pathname.split("/")[1] ?? "";
  const bannerLang = /^[a-z]{2}(-[A-Za-z]{2})?$/.test(firstSegment) ? firstSegment : "ko";

  const isProtectedAdminRoute =
    pathname === "/bank/admin" ||
    pathname.startsWith("/bank/admin/") ||
    pathname === "/command" ||
    pathname.startsWith("/command/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/");
  const isLocalAdminPreview = pathname === "/admin-preview" || pathname.startsWith("/admin-preview/");
  const isCenterPreview = pathname === "/center-preview" || pathname.startsWith("/center-preview/");
  const isCommandCenterRoute = pathname === "/command-center" || pathname.startsWith("/command-center/");
  const isAdminRoute = isProtectedAdminRoute || isLocalAdminPreview || isCenterPreview || isCommandCenterRoute;
  const isMemberWorkspace = pathname === "/my" || pathname.startsWith("/my/");
  // 로그인·가입 화면은 입력창과 체크박스가 화면 끝까지 차므로 챗봇 런처를 띄우지 않는다.
  const isCredentialFormRoute =
    pathname === "/bank/login" ||
    pathname === "/bank/account" ||
    pathname === "/signup" ||
    pathname === "/login" ||
    pathname.startsWith("/signup/") ||
    pathname.startsWith("/auth/");

  // 클라우드템 전환 퍼널은 회사 헤더·메뉴 없이 후킹 화면부터 시작한다.
  // /cloudtem은 추천 링크 브리지, /cloudtem/trial은 무료 체험 전환 퍼널이다.
  // 두 화면 모두 회사 헤더·메뉴 없이 보여 준다.
  const isFunnelRoute =
    pathname === "/cloudtem" ||
    pathname === "/cloudtem/trial" ||
    pathname.startsWith("/cloudtem/trial/") ||
    // 2026-12-12: 12/18 사전 약정 접수(/apply-1218)는 약정서 한 장으로 끝나는 화면이다.
    // 위 배너·검색·사이트 메뉴·대형 푸터를 걷어내고, 접수와 공유에만 시선을 모은다.
    pathname === "/apply-1218" ||
    pathname.startsWith("/apply-1218/") ||
    // 2026-12-14: 100% 자동수익 랜딩(/autorevenue)은 첫 화면이 3D 후킹 그림이어야 한다.
    // 위 배너·사이트 메뉴·대형 푸터를 걷어내고, 그림 → 비교 → 신청 버튼 한 줄로만 이어진다.
    pathname === "/autorevenue" ||
    pathname.startsWith("/autorevenue/");

  // 2027-01-01 「최고예요 총무님」(/chongmunim)은 자기 머리말·꼬리말([로고][언어][공유], 🌙/☀️)을
  // 스스로 그린다. 사이트 공통 배너·메뉴·검색·푸터·챗 런처를 걷어 내고 페이지만 그린다.
  // (돌피니 오브는 루트 레이아웃 스크립트라 그대로 살아 있다.)
  const isChongmunimRoute = pathname === "/chongmunim" || pathname.startsWith("/chongmunim/");

  // 외부 링크 브리지(/cloudtem, /daangn)는 짧은 화면 하나로 끝난다.
  // 메뉴·푸터·챗봇 없이 큰 카피와 CTA만 보여 주고 곧바로 이동한다.
  const isBridgeRoute = pathname === "/cloudtem" || pathname === "/daangn" || pathname === "/neora";
  // 니오라 분양 안내(/neora)는 사업자에게 링크로 보내는 한 장짜리 세일즈 페이지다.
  // 일반 쇼핑 고객용 머리말·푸터·챗봇 없이 페이지 안의 안내만 보여 준다.

  // 결제·주문 화면은 배너로 시선을 빼앗지 않는다(구매 확신·신뢰가 우선).
  // 니오라(/neora)·관리자 화면은 위에서 일찍 빠져 배너가 붙지 않는다.
  const isCheckoutRoute =
    pathname === "/store/cart" ||
    pathname.startsWith("/store/checkout") ||
    pathname.startsWith("/store/complete") ||
    pathname === "/store/refund";

  if (isAdminRoute) {
    return <>{children}</>;
  }

  if (isMemberWorkspace) {
    return <>{children}</>;
  }

  if (isBridgeRoute) {
    return <>{children}</>;
  }

  if (isChongmunimRoute) {
    return <>{children}</>;
  }

  if (isFunnelRoute) {
    // 2026-12-14: 100% 자동수익 랜딩은 챗봇 버튼도 두지 않는다(신청 버튼 하나에만 시선이 모이게).
    const hideAssistant = pathname === "/autorevenue" || pathname.startsWith("/autorevenue/");
    return (
      <>
        <main className="flex min-w-0 w-full flex-1 flex-col">{children}</main>
        {hideAssistant ? null : assistant}
      </>
    );
  }

  return (
    <>
      {/* 전 사이트 통합 상단 배너. 관리·결제·니오라 화면은 위에서 일찍 빠지므로 붙지 않는다. */}
      {isCheckoutRoute ? null : <TopBanner lang={bannerLang} />}
      {header}
      {search}
      <main className="flex min-w-0 w-full flex-1 flex-col">{children}</main>
      {footer}
      {isCredentialFormRoute ? null : assistant}
    </>
  );
}
