import type { Metadata } from "next";
import Image from "next/image";

import { company } from "@/config/company";

import { CarrotBurst } from "./carrot-burst";

/** 당근 모임 'AIㆍChatGPTㆍCodexㆍClaude' 초대 링크(모임장: 마도남). */
const daangnInviteUrl = "https://daangn.com/kr/share/community/ref/invite-group/7VkIZUT3au";

const pageTitle = "AI·ChatGPT·Codex·Claude 모임장 마도남과 함께하는 실전 AI 커뮤니티 | BIZAITO";
const pageDescription =
  "매일 쏟아지는 AI 소식을 실전 프롬프트와 사업 적용 사례로 정리해 나누는 당근 모임. 비자이토 모임장 마도남의 초대 링크로 바로 참여하세요.";
const ogImage = {
  url: "/brand/daangn-bridge-og.png",
  width: 1200,
  height: 630,
  alt: "AI·ChatGPT·Codex·Claude 모임장 마도남과 함께하는 실전 AI 커뮤니티 — 당근 모임 초대",
};

/**
 * 당근 모임 초대 브리지(당근 오렌지 + 크림 톤).
 *
 * 대표님 연출: 큰 당근이 가루가 되어 오른쪽 위로 흩날린 뒤(약 1초) 초대 링크로 넘어간다.
 * - 서버 리다이렉트가 아니라 HTTP 200 HTML을 먼저 내려 준다(OG 미리보기·비자이토 고래 파비콘이 크롤러에 보이게).
 * - 화면이 뜬 뒤 연출 → 클라이언트에서 이동. 늦게 뜨는 환경을 위해 직접 누르는 버튼과 <noscript> 즉시 이동을 함께 둔다.
 * - 파비콘은 루트 레이아웃의 비자이토 고래 아이콘(brand/bizaito-mark-*.png)을 물려받는다.
 */
export const metadata: Metadata = {
  alternates: { canonical: "/daangn" },
  title: pageTitle,
  description: pageDescription,
  robots: { follow: true, index: false },
  openGraph: {
    type: "website",
    siteName: "BIZAITO",
    locale: "ko_KR",
    url: "/daangn",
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

export default function DaangnBridgePage() {
  return (
    <div className="relative isolate flex min-h-dvh w-full flex-col overflow-hidden bg-[#FFF8F3] text-[#1F1A17]">
      {/* 배경: 따뜻한 크림 + 옅은 당근 그리드 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-80"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,111,15,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,111,15,0.07) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(120% 80% at 50% 40%, #000 30%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(120% 80% at 50% 40%, #000 30%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF6F0F]/14 blur-[120px]"
      />

      {/* 크롤러·자바스크립트 없이 들어온 방문자용 즉시 이동 */}
      <noscript
        dangerouslySetInnerHTML={{
          __html: `<meta http-equiv="refresh" content="0;url=${daangnInviteUrl}" />`,
        }}
      />

      <header className="mx-auto flex w-full max-w-3xl items-center justify-center gap-2 pt-6">
        <Image
          alt="BIZAITO 고래 마스코트"
          className="size-7 rounded-[0.5rem] ring-1 ring-[#FF6F0F]/25"
          height={56}
          priority
          src="/brand/bizaito-mark-72.png"
          width={56}
        />
        <span className="text-xs font-black tracking-[0.18em] text-[#1F1A17]">BIZAITO</span>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 text-center">
        <CarrotBurst targetUrl={daangnInviteUrl} />

        <p className="mt-2 break-keep text-[15px] font-bold leading-6 text-[#1F1A17] sm:text-lg">
          AI·ChatGPT·Codex·Claude 실전 모임으로 이동 중…
        </p>
        <p className="mt-1 break-keep text-xs leading-5 text-[#8A7C73] sm:text-sm">
          모임장 마도남과 함께하는 당근 모임 초대 링크로 넘어갑니다.
        </p>

        <a
          className="interactive-button mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#FF6F0F] px-7 py-3 text-sm font-black text-white shadow-[0_12px_28px_rgba(255,111,15,0.28)] transition hover:brightness-95"
          href={daangnInviteUrl}
          rel="noopener"
        >
          당근 모임 바로 참여하기
          <span aria-hidden="true">→</span>
        </a>
        <p className="mt-3 text-[11px] leading-5 text-[#A3958B]">
          자동으로 이동하지 않으면 위 버튼을 눌러 주세요.
        </p>
      </main>

      <footer className="mx-auto w-full max-w-2xl px-5 pb-7 text-center">
        <p className="text-[10px] leading-5 text-[#B3A69C]">
          © {company.copyrightYear} {company.serviceName}. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
