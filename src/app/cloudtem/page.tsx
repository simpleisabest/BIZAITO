import type { Metadata } from "next";
import Image from "next/image";

import { BridgeRedirect } from "@/components/bridge/bridge-redirect";
import { company } from "@/config/company";
import { cloudtemReferralUrl } from "@/config/family-sites";

const pageTitle = "쇼핑몰 일은 AI 직원에게, 사장님은 하루 10분 감독만 | 클라우드템 × 비자이토";
const pageDescription =
  "소싱·상세페이지·중국어 번역·쇼츠 마케팅까지 24시간 자동. 클라우드템 AI 쇼핑몰을 비자이토 추천 링크로 바로 만나보세요.";
const ogImage = {
  url: "/brand/cloudtem-bridge-og.png",
  width: 1200,
  height: 630,
  alt: "쇼핑몰 일은 AI 직원에게 맡기고, 사장님은 하루 10분 감독만 하세요 — 클라우드템 AI 쇼핑몰",
};

/** 화면에 보여 주고 이동하기까지의 시간(ms). 카피를 읽을 수 있는 최소 시간. */
const BRIDGE_DELAY_MS = 1800;

/**
 * 클라우드템 추천 링크 브리지 페이지(어두운 네온 라임 톤).
 *
 * 대표님이 카톡·SNS로 공유하는 짧은 주소(bizaito.com/cloudtem)다.
 * - 반드시 HTTP 200 HTML로 응답한다. 서버 리다이렉트로 처리하면 카카오톡·SNS
 *   크롤러가 비자이토 고래 파비콘과 OG 정보를 읽지 못한다.
 * - 화면이 뜬 뒤 BRIDGE_DELAY_MS 뒤에 클라이언트에서 추천 링크로 이동한다(추천 쿠키 유지).
 * - 파비콘은 루트 레이아웃의 비자이토 고래 아이콘(brand/bizaito-mark-*.png)을 그대로 물려받는다.
 * - 클라우드템의 실제 화면(딥 블랙 + 네온 라임 + 라임→스카이→퍼플 그라데이션)에 맞춰 톤을 통일했다.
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

const proofPoints = ["0원 체험", "상품등록 자동", "중국어 번역", "쇼츠·SNS 마케팅"] as const;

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
        className="pointer-events-none absolute -top-48 left-1/2 -z-10 size-[34rem] -translate-x-1/2 rounded-full bg-[#D9FF3F]/15 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-56 right-[-8rem] -z-10 size-[30rem] rounded-full bg-[#8B5CF6]/18 blur-[140px]"
      />

      {/* 크롤러·자바스크립트 없이 들어온 방문자용 즉시 이동 */}
      <noscript
        dangerouslySetInnerHTML={{
          __html: `<meta http-equiv="refresh" content="0;url=${cloudtemReferralUrl}" />`,
        }}
      />

      <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-5 pt-6">
        <div className="flex items-center gap-2.5">
          <Image
            alt="BIZAITO 고래 마스코트"
            className="size-9 rounded-[0.65rem] ring-1 ring-white/10"
            height={72}
            priority
            src="/brand/bizaito-mark-72.png"
            width={72}
          />
          <span className="text-sm font-black tracking-[0.18em] text-white">BIZAITO</span>
        </div>
        <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-[#D9FF3F]">
          CLOUDTEM
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-white/75">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#D9FF3F] shadow-[0_0_10px_#D9FF3F]" />
            AI SHOPPING AUTOMATION · 지금 이동
          </span>
        </div>

        <h1 className="mt-5 break-keep text-[1.9rem] font-black leading-[1.24] tracking-tight text-white sm:text-[2.5rem] sm:leading-[1.2]">
          쇼핑몰 일은 AI 직원에게 맡기고,
          <br />
          <span className="bg-[linear-gradient(96deg,#D9FF3F_0%,#7DD3FC_46%,#8B5CF6_100%)] bg-clip-text text-transparent">
            사장님은 하루 10분 감독만 하세요
          </span>
        </h1>

        <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#A6AEBD] sm:text-base sm:leading-8">
          소싱부터 상세페이지, 중국어 번역, 쇼츠·SNS 마케팅까지 <strong className="font-semibold text-white">24시간 자동</strong>.
          비자이토 추천 링크로 클라우드템 AI 쇼핑몰을 바로 열어 드립니다.
        </p>

        <ul className="mt-6 flex flex-wrap gap-2">
          {proofPoints.map((point) => (
            <li
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold text-white/70"
              key={point}
            >
              {point}
            </li>
          ))}
        </ul>

        <a
          className="interactive-button mt-8 inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-[1.1rem] bg-[#D9FF3F] px-6 py-4 text-lg font-black text-[#0B0C10] shadow-[0_0_50px_rgba(217,255,63,0.32)] transition hover:brightness-95 sm:w-auto sm:min-w-[22rem]"
          href={cloudtemReferralUrl}
          rel="sponsored noopener"
        >
          지금 바로 AI 직원 만나기
          <span aria-hidden="true">→</span>
        </a>

        <p className="mt-3 flex items-center gap-2 text-xs text-[#8C94A3]">
          <span aria-hidden="true" className="flex gap-1">
            <span className="size-1 animate-pulse rounded-full bg-[#D9FF3F]" />
            <span className="size-1 animate-pulse rounded-full bg-[#D9FF3F] [animation-delay:150ms]" />
            <span className="size-1 animate-pulse rounded-full bg-[#D9FF3F] [animation-delay:300ms]" />
          </span>
          약 {Math.round(BRIDGE_DELAY_MS / 100) / 10}초 뒤 자동으로 이동합니다. 이동되지 않으면 위 버튼을 눌러 주세요.
        </p>
      </main>

      <footer className="mx-auto w-full max-w-3xl px-5 pb-8">
        <p className="text-[11px] leading-5 text-[#6E7686]">
          이 링크는 비자이토의 제휴(추천) 링크입니다. 링크를 통해 가입하면 비자이토에 소정의 수수료가 지급될 수 있으며,
          무료 체험 단계에서는 결제가 발생하지 않습니다.
        </p>
        <p className="mt-3 text-[11px] text-[#4C5361]">
          © {company.copyrightYear} {company.serviceName}. All rights reserved.
        </p>
      </footer>

      <BridgeRedirect delayMs={BRIDGE_DELAY_MS} target={cloudtemReferralUrl} />
    </div>
  );
}
