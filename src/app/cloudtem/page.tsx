import type { Metadata } from "next";

import { InstallAppButton } from "@/components/bridge/install-app-button";
import { cloudtemReferralUrl } from "@/config/family-sites";

const pageTitle = "직원 월급 0원! 내 대신 일하는 AI 쇼핑몰 | 클라우드템 × 비자이토";
const pageDescription =
  "상품 등록부터 마케팅·홍보까지 100% AI 자동화 · 오늘 0원 무료 체험. 비자이토 추천 링크로 클라우드템 AI 쇼핑몰을 바로 시작하세요.";
const ogImage = {
  url: "/brand/cloudtem-bridge-og.png",
  width: 1200,
  height: 630,
  alt: "직원 월급 0원! 내 대신 일하는 AI 쇼핑몰 — 클라우드템 AI 쇼핑몰 무료 체험",
};

/**
 * 클라우드템 소개·이동 페이지(딥 블랙 그리드 · 카피 + 고래 버튼 하나).
 *
 * 대표님 지시(2026-12-06): "/daangn과 동일하게 /cloudtem에서도 공용 상단 헤더·하단 푸터를 100% 숨기세요.
 * 딥 블랙 그리드 전체 화면 가운데에 메인 카피 + 큰 고래 버튼 + 작은 '설치 없이 바로 이동' 링크만 딱 강력하게."
 * - 화면에는 비자이토 로고 이미지·회사 푸터·저작권 표기를 두지 않는다. (공용 헤더·푸터는 RouteAwareShell이 숨긴다)
 * - 남기는 것은 카피, 고래 버튼, 작은 이동 링크, 그리고 추천(제휴) 링크 고지 한 줄뿐이다.
 *   고지는 표시광고법상 추천·보증 사실을 알리는 최소 문구라 지우지 않고 링크 바로 아래 작게 둔다.
 * - 반드시 HTTP 200 HTML로 응답한다. 서버 리다이렉트로 처리하면 카카오톡·SNS
 *   크롤러가 비자이토 고래 파비콘과 OG 정보를 읽지 못한다.
 * - 자동 이동은 하지 않는다. 고래 버튼을 눌렀을 때만 설치(가능한 브라우저) 후 추천 링크로 간다.
 * - 파비콘은 루트 레이아웃의 비자이토 고래 아이콘(brand/bizaito-mark-*.png)을 그대로 물려받는다.
 */
export const metadata: Metadata = {
  alternates: { canonical: "/cloudtem" },
  title: pageTitle,
  description: pageDescription,
  robots: { follow: true, index: false },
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
        <h1 className="break-keep text-[2rem] font-black leading-[1.24] tracking-tight text-white sm:text-[2.7rem] sm:leading-[1.18]">
          직원 월급 0원!
          <br />
          <span className="bg-[linear-gradient(96deg,#D9FF3F_0%,#7DD3FC_48%,#8B5CF6_100%)] bg-clip-text text-transparent">
            내 대신 일하는 AI 쇼핑몰,
          </span>
          <br />
          지금 무료로 시작하세요
        </h1>

        <InstallAppButton targetLabel="클라우드템" targetUrl={cloudtemReferralUrl} />

        <a
          className="mt-5 text-xs font-semibold text-[#8C94A3] underline decoration-white/25 underline-offset-4 hover:text-white"
          href={cloudtemReferralUrl}
          rel="sponsored noopener"
        >
          설치 없이 바로 이동
        </a>

        <p className="mt-6 text-[10px] leading-4 text-[#4C5361]">
          비자이토 제휴(추천) 링크입니다. 무료 체험 단계에서는 결제가 발생하지 않습니다.
        </p>
      </main>
    </div>
  );
}
