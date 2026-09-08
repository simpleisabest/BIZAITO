"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { GlobalConversionCTA } from "@/components/conversion/global-conversion-cta";
import { NewsContextualPortal } from "@/components/conversion/news-contextual-portal";
import { PostHelpPortal } from "@/components/help/post-help-portal";
import type { ConversionAudience } from "@/lib/conversion/cta-engine";
import { JourneyPageTracker } from "@/components/analytics/journey-page-tracker";

type RouteAwareShellProps = Readonly<{
  children: ReactNode;
  header: ReactNode;
  search: ReactNode;
  footer: ReactNode;
  assistant: ReactNode;
  conversionAudience: ConversionAudience;
}>;

export function RouteAwareShell({
  children,
  header,
  search,
  footer,
  assistant,
  conversionAudience,
}: RouteAwareShellProps) {
  const pathname = usePathname();
  const isProtectedAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLocalAdminPreview = pathname === "/admin-preview" || pathname.startsWith("/admin-preview/");
  const isCenterPreview = pathname === "/center-preview" || pathname.startsWith("/center-preview/");
  const isAdminLoginPreview = pathname === "/admin-login-preview" || pathname.startsWith("/admin-login-preview/");
  const isOrganizationAdmin = /^\/[a-z]{2}(?:-[A-Z]{2})?\/organization\/admin(?:\/|$)/.test(pathname);
  const isAdminRoute = isProtectedAdminRoute || isLocalAdminPreview || isCenterPreview || isAdminLoginPreview || isOrganizationAdmin;
  const isMemberWorkspace = pathname === "/my" || pathname.startsWith("/my/") || pathname === "/member-preview";
  const isQuestionFirstHome = pathname === "/";
  const isPhase3ContentRoute = pathname === "/business" || pathname === "/news" || /^\/[a-z]{2}(?:-[A-Z]{2})?\/news(?:\/|$)/.test(pathname);
  const suppressConversion = isPhase3ContentRoute || pathname.startsWith("/auth/") || pathname.startsWith("/login") || pathname.startsWith("/signup") || pathname.startsWith("/legal") || /\/[a-z]{2}(?:-[A-Z]{2})?\/(?:help|qna)(?:\/|$)/.test(pathname) || pathname === "/help" || pathname === "/qna";

  if (isAdminRoute) {
    return <><JourneyPageTracker />{children}</>;
  }

  if (isMemberWorkspace) {
    return <><JourneyPageTracker />{children}</>;
  }

  return (
    <>
      <JourneyPageTracker />
      {header}
      {!isQuestionFirstHome && search}
      <main className="flex min-w-0 w-full flex-1 flex-col">{children}</main>
      {!isQuestionFirstHome && <PostHelpPortal />}
      {!suppressConversion && !isQuestionFirstHome && <NewsContextualPortal />}
      {!suppressConversion && !isQuestionFirstHome && <GlobalConversionCTA audience={conversionAudience} />}
      {!isQuestionFirstHome && footer}
      {!isQuestionFirstHome && !isPhase3ContentRoute && assistant}
      {!suppressConversion && !isQuestionFirstHome && <GlobalConversionCTA audience={conversionAudience} variant="sticky" />}
    </>
  );
}
