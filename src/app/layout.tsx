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
import { PwaInstallPrompt } from "@/components/pwa/pwa-install-prompt";
import { AdSenseScript } from "@/components/adsense/adsense-script";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";
import { company } from "@/config/company";

import "./globals.css";

/**
 * 2026-12-20 대표님 긴급 지시 — 2027-01-01 00:00 공개 전까지 돌피니 위젯 스크립트 비노출.
 * 2027-01-01 00:00 정시에 이 값만 true로 바꾸면 위젯이 그대로 다시 켜진다.
 */
const SHOW_DOLPHINY_SCRIPT = false;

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
      <head>
        <script async src="https://stats.bizaito.com/t.js" data-site="biz" />
        {/* 라이트 / 소프트 다크 — 첫 페인트 전에 저장된 선택을 칠해 흰 화면이 번쩍이지 않게 한다.
            키는 components/layout/theme-toggle.tsx 의 THEME_STORAGE_KEY 와 같아야 한다. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{if(window.localStorage.getItem("bizaito-theme")==="dark"){document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark";}}catch(e){}})();',
          }}
        />
        {/*
          안드로이드 엣지투엣지 웹뷰는 env(safe-area-inset-bottom)을 0px 로 돌려줘
          하단 고정 바·챗 런처가 시스템 바에 반쯤 가린다. 인셋이 0이고 화면이
          빠짐없이 쓰이면 --sab 를 56px 로 올린다(--sab 기본값은 globals.css :root).
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){function f(){try{var d=document.documentElement;var p=document.createElement('span');p.style.cssText='position:fixed;left:-9999px;top:0;width:1px;height:env(safe-area-inset-bottom,0px)';document.body.appendChild(p);var ins=p.getBoundingClientRect().height;p.remove();if(ins>=12)return;if(!/Android/i.test(navigator.userAgent||''))return;var sh=screen.height||0;var sa=!!(window.matchMedia&&(window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches));if(!sa&&sh>0&&window.innerHeight<sh-40)return;d.style.setProperty('--sab','56px');d.setAttribute('data-sab-fallback','1');}catch(e){}}function go(){if(!document.body){document.addEventListener('DOMContentLoaded',f,{once:true});return;}f();setTimeout(f,500);}go();window.addEventListener('orientationchange',function(){setTimeout(f,500);});})();`,
          }}
        />
      </head>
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
        {/* 첫 진입 홈 화면 앱 설치 안내 — 앙증맞은 하단 미니 카드 */}
        <PwaInstallPrompt />
      {SHOW_DOLPHINY_SCRIPT && (<script src="https://autoaction.site/dolphiny.js" data-site="bizaito.com" data-theme="auto" defer />)}
        {/* 2026-12-24 — 우측 하단 엠바고 배지 v2(세로 2단: 원형 고래 로고 단독 + 10px 날짜 · 이름 숨김). 2027-01-01 00:00 KST 자동 해제.
            회원·파트너 전용 개인 페이지(전화번호 추천코드 경로·관리/계정 경로)는 스크립트가 스스로 숨긴다. */}
        <script src="/embargo-badge.js" data-embargo="2027-01-01" defer />
      </body>
    </html>
  );
}
