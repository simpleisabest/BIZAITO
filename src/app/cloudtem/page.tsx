import type { Metadata } from "next";
import Image from "next/image";

import { InstallAppButton } from "@/components/bridge/install-app-button";
import { cloudtemReferralUrl } from "@/config/family-sites";

const pageTitle = "직원 월급 0원! 내 대신 일하는 AI 쇼핑몰 | 클라우드템 × 비자이토";
const pageDescription =
  "상품 등록부터 마케팅·홍보까지 100% AI 자동화 · 오늘 0원 무료 체험. 비자이토 추천 링크로 클라우드템 AI 쇼핑몰을 바로 시작하세요.";
const ogImage = {
  url: "/brand/cloudtem-bridge-og.png",
  width: 1200,
  height: 630,
  alt: "직원 월급 0원! 내 대신 일하는 AI 쇼핑몰 — 클라우드템 × 비자이토",
};

/**
 * 클라우드템 소개·이동 페이지(딥 블랙 그리드 · 비자이토 고래 × 클라우드템 지구본 · 카피 + 버튼).
 *
 * 대표님 지시(2026-12-06):
 * - "/daangn과 동일하게 /cloudtem에서도 공용 상단 헤더·하단 푸터를 100% 숨기세요."
 * - "이걸 이용해서 클라우드템 브리지에 가게 해. 고래랑 같이. 이 로고 × 고래 그림 넣어주면 되겠지?"
 *   → 깔끔한 단일 화면 가운데에 `비자이토 고래 × 클라우드템 지구본`을 나란히(가운데 ×) 둔다.
 * - "https://www.bizaito.com/cloudtem 이걸 설치했더니 비자이토 파비콘이 설치됐다. 그림(클라우드템
 *   청록 지구본)이 설치되어야 한다." → 이 페이지에서 설치하면 클라우드템 지구본 아이콘·이름으로
 *   홈 화면에 추가되도록 전용 매니페스트(/cloudtem-manifest.webmanifest)와 아이콘을 연결한다.
 *   (루트 /manifest.webmanifest는 쓰지 않는다. <link rel="manifest">는 이 페이지에 하나만 둔다.)
 * - 화면에는 비자이토 로고 이미지·회사 푸터·저작권 표기를 두지 않는다. (공용 헤더·푸터는 RouteAwareShell이 숨긴다)
 * - 남기는 것은 로고 콜라보, 카피, 고래 버튼, 작은 이동 링크뿐이다.
 *   제휴 고지 문구는 대표님 지시(2026-12-06)로 화면에서 완전히 뺐다. 링크에는 rel="sponsored"를
 *   그대로 두어 검색엔진에는 제휴 링크임이 표시된다.
 * - 반드시 HTTP 200 HTML로 응답한다. 서버 리다이렉트로 처리하면 카카오톡·SNS
 *   크롤러가 OG 정보를 읽지 못한다.
 * - 자동 이동은 하지 않는다. 고래 버튼을 눌렀을 때만 설치(가능한 브라우저) 후 추천 링크로 간다.
 */
export const metadata: Metadata = {
  alternates: { canonical: "/cloudtem" },
  title: pageTitle,
  description: pageDescription,
  robots: { follow: true, index: false },
  // 이 화면에서 홈 화면에 추가하면 비자이토가 아니라 클라우드템(지구본)이 설치된다.
  manifest: "/cloudtem-manifest.webmanifest",
  applicationName: "클라우드템",
  appleWebApp: {
    capable: true,
    title: "클라우드템",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/brand/cloudtem-globe-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/cloudtem-globe-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/brand/cloudtem-globe-180.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: "BIZAITO",
    locale: "ko_KR",
    url: "/cloudtem",
    title: pageTitle,
    description: pageDescription,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: [ogImage.url],
  },
};

export default function CloudtemBridgePage() {
  return (
    <div className="relative isolate flex min-h-dvh w-full flex-col overflow-hidden bg-[#08090F] text-white">
      {/* 배경: 딥 블랙 + 미세 그리드 + 네온 라임 광원 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(130% 85% at 50% 0%, #000 45%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(130% 85% at 50% 0%, #000 45%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 size-[32rem] -translate-x-1/2 rounded-full bg-[#D9FF3F]/16 blur-[130px]"
      />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-14 text-center">
        {/* 비자이토 고래 × 클라우드템 지구본 */}
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-[1.2rem] shadow-[0_10px_34px_rgba(0,0,0,0.55)] ring-1 ring-white/18 sm:size-20">
            <Image
              alt="비자이토"
              className="size-full object-cover"
              height={80}
              priority
              src="/brand/bizaito-mark-512.png"
              width={80}
            />
          </span>
          <span aria-hidden="true" className="text-xl font-black text-white/35 sm:text-2xl">
            ×
          </span>
          <span className="relative flex size-16 shrink-0 items-center justify-center sm:size-20">
            <Image
              alt="클라우드템"
              className="size-full object-contain drop-shadow-[0_6px_26px_rgba(20,220,190,0.45)]"
              height={80}
              priority
              src="/brand/cloudtem-globe-512.png"
              width={80}
            />
          </span>
        </div>
        <p className="mt-3 text-[11px] font-bold tracking-[0.22em] text-[#8C94A3]">
          BIZAITO <span className="text-[#4C5361]">×</span> CLOUDTEM
        </p>

        <h1 className="mt-7 break-keep text-[2rem] font-black leading-[1.24] tracking-tight text-white sm:text-[2.7rem] sm:leading-[1.18]">
          직원 월급 0원!
          <br />
          <span className="bg-[linear-gradient(96deg,#D9FF3F_0%,#7DD3FC_48%,#8B5CF6_100%)] bg-clip-text text-transparent">
            내 대신 일하는 AI 쇼핑몰,
          </span>
          <br />
          지금 무료로 시작하세요
        </h1>

        <InstallAppButton targetUrl={cloudtemReferralUrl} />

        <a
          className="mt-5 text-xs font-semibold text-[#8C94A3] underline decoration-white/25 underline-offset-4 hover:text-white"
          href={cloudtemReferralUrl}
          rel="sponsored noopener"
        >
          설치 없이 바로 이동
        </a>

      </main>
    </div>
  );
}
