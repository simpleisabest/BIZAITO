import type { Metadata } from "next";
import Image from "next/image";

import { company } from "@/config/company";
import { cloudtemReferralUrl } from "@/config/family-sites";

import { BridgeRedirect } from "./bridge-redirect";

const pageTitle = "클라우드템(CloudTem) × 비자이토 공식 파트너";
const pageDescription =
  "무인·온라인 쇼핑몰·셀러 솔루션 클라우드템을 비자이토 추천 링크로 바로 만나보세요.";
const ogImage = {
  url: "/brand/cloudtem-bridge-og.png",
  width: 1200,
  height: 630,
  alt: "클라우드템 AI 쇼핑몰 × 비자이토 공식 추천 링크",
};

/**
 * 클라우드템 추천 링크 브리지 페이지.
 *
 * 대표님이 카톡·SNS로 공유하는 짧은 주소(bizaito.com/cloudtem)다.
 * - 반드시 HTTP 200 HTML로 응답한다. 서버 리다이렉트로 처리하면 카카오톡·SNS
 *   크롤러가 비자이토 고래 파비콘과 OG 정보를 읽지 못한다.
 * - 화면이 뜬 뒤 300ms 안에 클라이언트에서 추천 링크로 이동한다(추천 쿠키 유지).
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
    <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#f8fbff] px-5 py-12">
      {/* 크롤러·자바스크립트 없이 들어온 방문자용 즉시 이동 */}
      <noscript
        dangerouslySetInnerHTML={{
          __html: `<meta http-equiv="refresh" content="0;url=${cloudtemReferralUrl}" />`,
        }}
      />

      <main className="w-full max-w-md text-center">
        <div className="mx-auto flex items-center justify-center gap-2">
          <Image
            src="/brand/bizaito-mark-192.png"
            alt="BIZAITO 고래 마스코트"
            width={48}
            height={48}
            priority
            className="size-12 rounded-xl"
          />
          <span className="text-lg font-black tracking-tight text-[#0b2540]">BIZAITO</span>
        </div>

        <p className="mt-6 text-[11px] font-bold tracking-[0.22em] text-[#0284c7]">
          BIZAITO × CLOUDTEM
        </p>
        <h1 className="mt-2 text-2xl font-black leading-tight tracking-tight text-[#0b2540] sm:text-3xl">
          클라우드템으로 이동합니다
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#475569]">
          무인·온라인 쇼핑몰 셀러 솔루션 클라우드템을
          <br className="sm:hidden" /> 비자이토 공식 추천 링크로 열고 있습니다.
        </p>

        <div
          aria-hidden="true"
          className="mx-auto mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-[#e2e8f0]"
        >
          <span className="block h-full w-1/2 animate-pulse rounded-full bg-[#0284c7]" />
        </div>

        <a
          className="interactive-button mt-7 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[#0284c7] px-6 py-4 text-base font-black text-white shadow-lg shadow-sky-600/20 hover:brightness-95"
          href={cloudtemReferralUrl}
          rel="sponsored noopener"
        >
          클라우드템으로 바로 이동
          <span aria-hidden="true">→</span>
        </a>
        <p className="mt-3 text-xs leading-5 text-[#64748b]">
          자동으로 이동하지 않으면 위 버튼을 눌러 주세요.
        </p>

        <p className="mt-8 text-[11px] leading-5 text-[#94a3b8]">
          이 링크는 비자이토의 제휴(추천) 링크입니다. 링크를 통해 가입하면 비자이토에 소정의
          수수료가 지급될 수 있으며, 무료 체험 단계에서는 결제가 발생하지 않습니다.
        </p>
      </main>

      <footer className="mt-10 text-[11px] text-[#94a3b8]">
        © {company.copyrightYear} {company.serviceName}. All rights reserved.
      </footer>

      <BridgeRedirect target={cloudtemReferralUrl} />
    </div>
  );
}
