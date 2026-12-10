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
import { AdSenseScript } from "@/components/adsense/adsense-script";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";
import { company } from "@/config/company";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** 사이트 대표 주소. 어깨(apex)는 항상 www로 모인다. */
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.bizaito.com";
const OG_IMAGE = "/brand/og-bizaito.png";

/**
 * 페이지마다 자기 주소를 표준 주소로 밝힌다.
 * 2026-12-10: 예전에는 `alternates.canonical`이 "/" 하나였는데, 루트 레이아웃 값이
 * 모든 하위 페이지에 그대로 상속되어 하위 페이지가 전부 "내 대표 주소는 홈"이라고
 * 말하는 상태였다(Search Console '사용자가 선정한 표준이 없는 중복 페이지').
 * proxy가 넘겨 준 현재 경로로 페이지 스스로를 표준 주소로 삼고, 각 페이지가 자기
 * `alternates`를 직접 적은 경우에는 그 값을 그대로 존중한다(Next가 덮어쓴다).
 */
export async function generateMetadata(): Promise<Metadata> {
  const headerList = await headers();
  const path = (headerList.get("x-bizaito-path") ?? "/").split(/[?#]/)[0] || "/";

  return {
    metadataBase: new URL(SITE_URL),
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
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "BIZAITO",
      title: "BIZAITO | AI Business Platform",
      description: "BIZAITO AI Business Platform",
      url: path,
      locale: "ko_KR",
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "BIZAITO · AI 비즈니스 플랫폼" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "BIZAITO | AI Business Platform",
      description: "BIZAITO AI Business Platform",
      images: [OG_IMAGE],
    },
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
}

/**
 * 검색엔진·AI가 업체 기본 정보를 기계적으로 읽을 수 있게 하는 구조화 데이터.
 * 2026-12-10: `/seo-audit` 진단에서 이 항목이 비어 5점이 깎겼다. 값은 company 한 곳에서 가져온다.
 */
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: company.legalName,
  alternateName: company.serviceName,
  url: SITE_URL,
  logo: `${SITE_URL}/brand/bizaito-mark-512.png`,
  image: `${SITE_URL}${OG_IMAGE}`,
  description: company.groupDescription,
  email: company.email,
  telephone: company.phone,
  address: {
    "@type": "PostalAddress",
    addressCountry: "KR",
    streetAddress: company.address,
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: company.email,
      availableLanguage: ["Korean"],
    },
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: company.serviceName,
  alternateName: company.serviceNameKo,
  url: SITE_URL,
  inLanguage: "ko-KR",
  publisher: { "@type": "Organization", name: company.legalName, url: SITE_URL },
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
        {/* 검색엔진·AI가 읽는 업체 기본 정보(구조화 데이터). 본문 맨 앞에 둔다. */}
        <script
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replaceAll("<", "\\u003c") }}
          type="application/ld+json"
        />
        <script
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replaceAll("<", "\\u003c") }}
          type="application/ld+json"
        />
        {/* AdSense 자동 광고. 소유권 확인과 광고 로딩에 함께 쓰인다.
            next/script는 런타임에 주입되므로, 초기 HTML에 그대로 실려
            크롤러가 바로 읽도록 script 태그를 직접 렌더한다.
            단, /neora(사업자에게 보내는 단독 세일즈 페이지)에는 광고를 싣지 않는다. */}
        <AdSenseScript />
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
