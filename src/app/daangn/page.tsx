import type { Metadata } from "next";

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
 * 대표님 지시(2026-12-06): "제일 상단에 로고하고 비자이또가 보이는데, 그거 안 보여도 돼.
 * 그냥 당근 로고가 … 흩어지면서" — 화면에는 비자이토 로고·이름·메뉴·푸터를 하나도 두지 않고,
 * 깔끔한 단일 배경 가운데에 선명한 당근 심볼만 띄운 뒤 가루로 흩날리며 사라지게 한다.
 *
 * - 공용 상단 헤더·푸터는 RouteAwareShell이 이 경로에서 렌더링하지 않는다(isBridgeRoute).
 *   이 페이지 자체도 header/footer 요소를 두지 않는다.
 * - 서버 리다이렉트가 아니라 HTTP 200 HTML을 먼저 내려 준다(OG 미리보기·비자이토 고래 파비콘이 크롤러에 보이게).
 * - 화면이 뜬 뒤 연출 → 클라이언트에서 이동. 자동 이동이 막힌 환경을 위해 작은 링크와 <noscript> 즉시 이동을 함께 둔다.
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
    <div className="relative isolate flex min-h-dvh w-full flex-col overflow-hidden bg-[#FFF8F3]">
      {/* 배경: 단일 크림 톤 + 가운데 옅은 당근빛 온기 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(58% 46% at 50% 46%, rgba(255,111,15,0.10) 0%, rgba(255,111,15,0.04) 42%, rgba(255,248,243,0) 72%)",
        }}
      />

      {/* 크롤러·자바스크립트 없이 들어온 방문자용 즉시 이동 */}
      <noscript
        dangerouslySetInnerHTML={{
          __html: `<meta http-equiv="refresh" content="0;url=${daangnInviteUrl}" />`,
        }}
      />

      <h1 className="sr-only">
        마도남의 당근 모임 AI·ChatGPT·Codex·Claude 초대 — 당근 모임으로 이동합니다
      </h1>

      <CarrotBurst targetUrl={daangnInviteUrl} />

      <div className="relative z-20 mt-auto flex w-full justify-center px-5 pb-7">
        <a
          className="text-[11px] font-medium tracking-wide text-[#1F1A17]/35 underline decoration-[#1F1A17]/20 underline-offset-4 transition hover:text-[#1F1A17]/60"
          href={daangnInviteUrl}
          rel="noopener"
        >
          바로 참여하기
        </a>
      </div>
    </div>
  );
}
