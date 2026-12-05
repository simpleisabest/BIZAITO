"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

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
  const isProtectedAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLocalAdminPreview = pathname === "/admin-preview" || pathname.startsWith("/admin-preview/");
  const isCenterPreview = pathname === "/center-preview" || pathname.startsWith("/center-preview/");
  const isAdminLoginPreview = pathname === "/admin-login-preview" || pathname.startsWith("/admin-login-preview/");
  const isAdminRoute = isProtectedAdminRoute || isLocalAdminPreview || isCenterPreview || isAdminLoginPreview;
  const isMemberWorkspace = pathname === "/my" || pathname.startsWith("/my/");
  // 로그인·가입 화면은 입력창과 체크박스가 화면 끝까지 차므로 챗봇 런처를 띄우지 않는다.
  const isCredentialFormRoute =
    pathname === "/signup" ||
    pathname === "/login" ||
    pathname.startsWith("/signup/") ||
    pathname.startsWith("/auth/");

  // 클라우드템 전환 퍼널은 회사 헤더·메뉴 없이 후킹 화면부터 시작한다.
  const isFunnelRoute = pathname === "/cloudtem" || pathname === "/cloudtem/thanks";

  if (isAdminRoute) {
    return <>{children}</>;
  }

  if (isMemberWorkspace) {
    return <>{children}</>;
  }

  if (isFunnelRoute) {
    return (
      <>
        <main className="flex min-w-0 w-full flex-1 flex-col">{children}</main>
        {assistant}
      </>
    );
  }

  return (
    <>
      {header}
      {search}
      <main className="flex min-w-0 w-full flex-1 flex-col">{children}</main>
      {footer}
      {isCredentialFormRoute ? null : assistant}
    </>
  );
}
