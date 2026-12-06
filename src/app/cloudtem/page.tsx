import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { InstallAppButton } from "@/components/bridge/install-app-button";
import { company } from "@/config/company";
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
 * 클라우드템 소개·이동 페이지(초심플: 카피 + 고래 버튼).
 *
 * 대표님이 카톡·SNS로 공유하는 짧은 주소(bizaito.com/cloudtem)다.
 * - 반드시 HTTP 200 HTML로 응답한다. 서버 리다이렉트로 처리하면 카카오톡·SNS
 *   크롤러가 비자이토 고래 파비콘과 OG 정보를 읽지 못한다.
 * - 자동 이동은 하지 않는다. 고래 버튼을 눌렀을 때만 설치(가능한 브라우저) 후 추천 링크로 간다.
 *   (자동으로 넘어가면 읽을 것도, 누를 것도 없이 화면이 사라진다.)
 * - 파비콘은 루트 레이아웃의 비자이토 고래 아이콘(brand/bizaito-mark-*.png)을 그대로 물려받는다.
 * - 클라우드템 실제 화면(딥 블랙 + 네온 라임 + 라임→스카이→퍼플 그라데이션) 톤만 쓴다. 카드·목록 없음.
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
      {/* 배경: 미세 그리드 + 네온 라임 광원 */}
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
        <Image
          alt="BIZAITO 고래 마스코트"
          className="size-14 rounded-[0.9rem] ring-1 ring-white/10"
          height={112}
          priority
          src="/brand/bizaito-mark-192.png"
          width={112}
        />

        <h1 className="mt-7 break-keep text-[1.85rem] font-black leading-[1.28] tracking-tight text-white sm:text-[2.6rem] sm:leading-[1.22]">
          직원 월급 0원!
          <br />
          <span className="bg-[linear-gradient(96deg,#D9FF3F_0%,#7DD3FC_48%,#8B5CF6_100%)] bg-clip-text text-transparent">
            내 대신 일하는 AI 쇼핑몰,
          </span>
          <br />
          지금 무료로 시작하세요
        </h1>

        <p className="mt-5 break-keep text-sm leading-6 text-[#A6AEBD] sm:text-base sm:leading-7">
          상품 등록부터 마케팅·홍보까지 100% AI 자동화 · 오늘 0원 무료 체험
        </p>

        <InstallAppButton targetLabel="클라우드템" targetUrl={cloudtemReferralUrl} />

        <a
          className="mt-5 text-xs font-semibold text-[#8C94A3] underline decoration-white/25 underline-offset-4 hover:text-white"
          href={cloudtemReferralUrl}
          rel="sponsored noopener"
        >
          설치 없이 바로 이동
        </a>
      </main>

      <footer className="mx-auto w-full max-w-2xl px-5 pb-7 text-center">
        <p className="text-[10px] leading-5 text-[#4C5361]">
          비자이토 제휴(추천) 링크입니다. 무료 체험 단계에서는 결제가 발생하지 않습니다.
        </p>
        <p className="mt-1 text-[10px] text-[#3A404D]">
          © {company.copyrightYear} {company.serviceName}.{" "}
          <Link className="hover:text-[#8C94A3]" href="/">
            bizaito.com
          </Link>
        </p>
      </footer>
    </div>
  );
}
