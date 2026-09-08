import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";

import { Footer, Header } from "@/components/layout";
import { RouteAwareShell } from "@/components/layout/route-aware-shell";
import { ChatbotLauncher } from "@/components/chat/chatbot-launcher";
import { GlobalSearch } from "@/components/search/global-search";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";
import { ExternalLandingTracker } from "@/components/external-traffic/external-landing-tracker";
import { SessionContinuity } from "@/components/auth/session-continuity";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.bizaito.com"),
  title: {
    default: "BIZAITO | AI를 비즈니스로",
    template: "%s | BIZAITO",
  },
  description:
    "AI 전문가, AI 도구, 뉴스, 교육과 프로젝트를 연결하는 AI 비즈니스 플랫폼 BIZAITO",
  applicationName: "BIZAITO",
  openGraph: { type: "website", siteName: "BIZAITO", title: "BIZAITO | AI Business Platform", description: "BIZAITO AI Business Platform" },
  twitter: { card: "summary_large_image", title: "BIZAITO | AI Business Platform", description: "BIZAITO AI Business Platform" },
  icons: { icon: "/icons/bizaito-favicon.svg" },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const isLocalAdminPreview =
    (await headers()).get("x-bizaito-local-admin-preview") === "1";
  const memberAccess = isLocalAdminPreview
    ? { status: "unauthenticated" as const }
    : await getCurrentMemberAccess().catch(
        () => ({ status: "unauthenticated" as const }),
      );
  const isAuthenticated = memberAccess.status !== "unauthenticated";
  const isActiveMember = memberAccess.status === "active";

  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SessionContinuity initialAuthenticated={isAuthenticated} />
        <Suspense fallback={null}><ExternalLandingTracker /></Suspense>
        <RouteAwareShell
          header={<Header initialIsAuthenticated={isAuthenticated} />}
          search={<GlobalSearch />}
          footer={<Footer />}
          assistant={<ChatbotLauncher isMember={isActiveMember} />}
          conversionAudience={isAuthenticated ? "FREE" : "ANONYMOUS"}
        >
          {children}
        </RouteAwareShell>
      </body>
    </html>
  );
}
