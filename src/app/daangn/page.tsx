import type { Metadata } from "next";
import Image from "next/image";

import { BridgeRedirect } from "@/components/bridge/bridge-redirect";
import { company } from "@/config/company";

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

/** 화면에 보여 주고 이동하기까지의 시간(ms). */
const BRIDGE_DELAY_MS = 1800;

/**
 * 당근 모임 초대 브리지 페이지(당근 오렌지 + 크림 톤).
 *
 * - bizaito.com/daangn 은 카톡·문자로 돌려 쓰는 짧은 주소다.
 * - 서버 리다이렉트가 아니라 HTTP 200 HTML을 먼저 내려 주고, 화면이 뜬 뒤 클라이언트에서 이동한다.
 *   (OG 미리보기·비자이토 고래 파비콘이 크롤러에 그대로 보이게 하기 위해서다.)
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

const proofPoints = ["매일 AI 소식", "실전 프롬프트", "사업 적용 사례", "모임장 마도남"] as const;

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
          maskImage: "radial-gradient(130% 85% at 50% 0%, #000 40%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(130% 85% at 50% 0%, #000 40%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-44 left-1/2 -z-10 size-[32rem] -translate-x-1/2 rounded-full bg-[#FF6F0F]/18 blur-[120px]"
      />

      <noscript
        dangerouslySetInnerHTML={{
          __html: `<meta http-equiv="refresh" content="0;url=${daangnInviteUrl}" />`,
        }}
      />

      <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-5 pt-6">
        <div className="flex items-center gap-2.5">
          <Image
            alt="BIZAITO 고래 마스코트"
            className="size-9 rounded-[0.65rem] ring-1 ring-[#FF6F0F]/25"
            height={72}
            priority
            src="/brand/bizaito-mark-72.png"
            width={72}
          />
          <span className="text-sm font-black tracking-[0.18em] text-[#1F1A17]">BIZAITO</span>
        </div>
        <span className="rounded-full border border-[#FF6F0F]/30 bg-white px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-[#FF6F0F]">
          DAANGN
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-10">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#FF6F0F]/25 bg-white px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-[#B24A05]">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#FF6F0F]" />
          AI 커뮤니티 · 초대 링크
        </span>

        <h1 className="mt-5 break-keep text-[1.75rem] font-black leading-[1.28] tracking-tight text-[#1F1A17] sm:text-[2.35rem] sm:leading-[1.22]">
          AI·ChatGPT·Codex·Claude
          <br />
          모임장 &lsquo;마도남&rsquo;과 함께하는
          <br />
          <span className="bg-[linear-gradient(96deg,#FF6F0F_0%,#FF9B4A_100%)] bg-clip-text text-transparent">
            실전 AI 커뮤니티
          </span>
        </h1>

        <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#5C534D] sm:text-base sm:leading-8">
          매일 쏟아지는 AI 소식을 <strong className="font-semibold text-[#1F1A17]">실전 프롬프트</strong>와{" "}
          <strong className="font-semibold text-[#1F1A17]">사업 적용 사례</strong>로 정리해 나누는 당근 모임입니다.
          동네 이웃과 묻고 답하며 AI를 실제 매출로 연결해 보세요.
        </p>

        <ul className="mt-6 flex flex-wrap gap-2">
          {proofPoints.map((point) => (
            <li
              className="rounded-full border border-[#F2E3D8] bg-white px-3 py-1 text-[11px] font-semibold text-[#6B5F57]"
              key={point}
            >
              {point}
            </li>
          ))}
        </ul>

        <a
          className="interactive-button mt-8 inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-[1.1rem] bg-[#FF6F0F] px-6 py-4 text-lg font-black text-white shadow-[0_14px_34px_rgba(255,111,15,0.32)] transition hover:brightness-95 sm:w-auto sm:min-w-[22rem]"
          href={daangnInviteUrl}
          rel="noopener"
        >
          지금 바로 당근 모임 참여하기
          <span aria-hidden="true">→</span>
        </a>

        <p className="mt-3 flex items-center gap-2 text-xs text-[#8A7C73]">
          <span aria-hidden="true" className="flex gap-1">
            <span className="size-1 animate-pulse rounded-full bg-[#FF6F0F]" />
            <span className="size-1 animate-pulse rounded-full bg-[#FF6F0F] [animation-delay:150ms]" />
            <span className="size-1 animate-pulse rounded-full bg-[#FF6F0F] [animation-delay:300ms]" />
          </span>
          약 {Math.round(BRIDGE_DELAY_MS / 100) / 10}초 뒤 자동으로 이동합니다. 이동되지 않으면 위 버튼을 눌러 주세요.
        </p>
      </main>

      <footer className="mx-auto w-full max-w-3xl px-5 pb-8">
        <p className="text-[11px] leading-5 text-[#9A8C82]">
          당근 모임 초대 링크로 이동합니다. 초대 링크는 모임장이 발급하며, 참여 조건은 당근 모임 안내를 따릅니다.
        </p>
        <p className="mt-3 text-[11px] text-[#B3A69C]">
          © {company.copyrightYear} {company.serviceName}. All rights reserved.
        </p>
      </footer>

      <BridgeRedirect delayMs={BRIDGE_DELAY_MS} target={daangnInviteUrl} />
    </div>
  );
}
