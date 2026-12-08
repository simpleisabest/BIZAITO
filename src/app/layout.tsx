import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";

import { Footer, Header } from "@/components/layout";
import { RouteAwareShell } from "@/components/layout/route-aware-shell";
import { ChatbotLauncher } from "@/components/chat/chatbot-launcher";
import { GlobalSearch } from "@/components/search/global-search";
import { PixelTracker } from "@/components/pixel/pixel-tracker";
import { TrafficBeacon } from "@/components/traffic/traffic-beacon";
import { AutoLanguageRedirect } from "@/components/layout/auto-language-redirect";
import { DynamicFavicon } from "@/components/layout/dynamic-favicon";
import { ServiceWorkerRegistrar } from "@/components/pwa/service-sw-registrar";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";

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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://bizaito.com"),
  title: {
    default: "BIZAITO | AI 전문 채널 · 디지털 스토어",
    template: "%s | BIZAITO",
  },
  description:
    "AI 뉴스와 전문가, 검증된 SaaS를 한곳에서. BIZAITO는 AI 전문 채널이자 전자책·AI 에이전트·SaaS·PWA를 한곳에서 사고파는 디지털 스토어입니다.",
  keywords: [
    "BIZAITO",
    "비자이토",
    "AI 뉴스",
    "AI 디지털 스토어",
    "AI 전문가",
    "SaaS 입점",
    "AI 바이브 코딩",
  ],
  applicationName: "BIZAITO",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "BIZAITO", title: "BIZAITO | AI Business Platform", description: "BIZAITO AI Business Platform" },
  twitter: { card: "summary_large_image", title: "BIZAITO | AI Business Platform", description: "BIZAITO AI Business Platform" },
  // Search Console ownership for bizaito.com. GA4 (G-PNS7S2W46P) is wired through
  // src/lib/pixel/external.ts and still loads only after analytics consent.
  verification: { google: "zbncMKizlw8qpzA_Y7dSGXr01WsHIHtzrh2qY7YMnkE" },
  // Google AdSense 사이트 소유권 확인용 메타 태그. publisher ID는 public/ads.txt와 같다.
  other: { "google-adsense-account": "ca-pub-6775676862232694" },
  icons: {
    icon: [
      { url: "/brand/bizaito-mark-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/bizaito-mark-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/bizaito-mark-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/brand/bizaito-mark-180.png", sizes: "180x180", type: "image/png" }],
  },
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
        {/* AdSense 자동 광고. 소유권 확인과 광고 로딩에 함께 쓰인다.
            next/script는 런타임에 주입되므로, 초기 HTML에 그대로 실려
            크롤러가 바로 읽도록 script 태그를 직접 렌더한다. */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6775676862232694"
          crossOrigin="anonymous"
        />
        <ServiceWorkerRegistrar />
        <PixelTracker />
        <TrafficBeacon />
        <DynamicFavicon open="/brand/bizaito-open-256.png" blink="/brand/bizaito-blink-256.png" />
        <AutoLanguageRedirect />
        <RouteAwareShell
          header={<Header initialIsAuthenticated={isAuthenticated} />}
          search={<GlobalSearch />}
          footer={<Footer />}
          assistant={<ChatbotLauncher isMember={isActiveMember} />}
        >
          {children}
        </RouteAwareShell>
      </body>
    </html>
  );
}
