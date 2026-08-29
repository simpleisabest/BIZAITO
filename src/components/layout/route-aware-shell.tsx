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
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      {search}
      <main className="flex min-w-0 w-full flex-1 flex-col">{children}</main>
      {footer}
      {assistant}
    </>
  );
}
