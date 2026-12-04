"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

type RouteAwareShellProps = Readonly<{
  children: ReactNode;
  header: ReactNode;
  search: ReactNode;
  footer: ReactNode;
  assistant: ReactNode;
  consult: ReactNode;
}>;

export function RouteAwareShell({
  children,
  header,
  search,
  footer,
  assistant,
  consult,
}: RouteAwareShellProps) {
  const pathname = usePathname();
  const isProtectedAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLocalAdminPreview = pathname === "/admin-preview" || pathname.startsWith("/admin-preview/");
  const isCenterPreview = pathname === "/center-preview" || pathname.startsWith("/center-preview/");
  const isAdminLoginPreview = pathname === "/admin-login-preview" || pathname.startsWith("/admin-login-preview/");
  const isAdminRoute = isProtectedAdminRoute || isLocalAdminPreview || isCenterPreview || isAdminLoginPreview;
  const isMemberWorkspace = pathname === "/my" || pathname.startsWith("/my/");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  if (isMemberWorkspace) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      {search}
      <main className="flex min-w-0 w-full flex-1 flex-col">{children}</main>
      {footer}
      {assistant}
      {consult}
    </>
  );
}
