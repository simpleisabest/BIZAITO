import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";

import { SeoAuditApp } from "@/components/seo-audit/audit-app";
import { Container } from "@/components/ui";
import { businessInfoRows, company } from "@/config/company";
import { AUDIT_CATEGORY_META } from "@/lib/seo/audit";

/**
 * `/seo-audit` — 무료 홈페이지 HTML·SEO 자가진단 퍼널.
 *
 * 2026-12-10 대표님 지시
 *  - 상대 업체의 1:1 문의 게시판에 "공개 HTML·SEO 무료 진단 리포트를 받아보시겠습니까?"라고
 *    제안한 뒤, 클릭해서 들어온 사장님이 **주소만 넣고 바로 진단**을 받는 설득형 퍼널.
 *  - 진단은 서버 실측(HTML·robots.txt·sitemap.xml), 가입 없이 5초 안에 100점 만점 점수.
 *  - 진단표 아래에서 업그레이드 상담·상세 리포트 신청이 이 화면 안에서 끝난다.
 *  - 온라인 세일즈맨 365는 맨 아래 보조 참고 링크로만 둔다.
 *
 * 법적 안전
 *  - 검색 순위·매출을 보장하지 않는다. 진단은 공개된 페이지만 읽는다고 밝힌다.
 *  - 사업자 정보·이용약관·개인정보처리방침을 하단에 표시한다(전자상거래법).
 */
/**
 * 주소(도메인)별 표준 주소.
 *
 * 2026-12-10 대표님 확정: `seo.bizaito.com` 을 이 진단 도구의 독립 주소로 쓴다.
 * - seo.bizaito.com 으로 들어오면 표준 주소도 seo.bizaito.com 이다.
 * - www.bizaito.com/seo-audit 으로 들어오면 기존 주소를 그대로 표준으로 둔다(기존 링크·검색 결과 보호).
 */
export async function generateMetadata(): Promise<Metadata> {
  const headerList = await headers();
  const host = (headerList.get("x-bizaito-host") ?? "").toLowerCase();
  const canonical = host === "seo.bizaito.com" ? "https://seo.bizaito.com/" : "https://www.bizaito.com/seo-audit";
  /**
   * 2026-12-10 대표님 지시(카톡·채팅 미리보기 전용화)
   *  - 예전: og:image 가 BIZAITO 일반 로고 + "AI 전문 채널 · 디지털 스토어" → 무엇을 하는 곳인지 안 보였다.
   *  - 지금: 전용 3D 돋보기 아이콘 + "당신의 홈페이지는 몇 점일까요?" 로 만든 1200×630 전용 이미지.
   *  - 카카오·페이스북이 예전 이미지를 계속 보여 주지 않게 `?v=` 로 주소를 바꿔 캐시를 돌린다.
   */
  const ogImageBase = host === "seo.bizaito.com" ? "https://seo.bizaito.com" : "https://www.bizaito.com";
  const ogImage = `${ogImageBase}/brand/og-seo-audit.png?v=20261210`;
  const title = "당신의 홈페이지는 몇 점일까요? | 무료 홈페이지 검색·AI 진단";
  const description =
    "돈 들여 만든 내 홈페이지, 네이버·구글·AI 검색에 진짜 나오고 있을까요? 주소만 넣으면 10초 만에 내 홈페이지 점수를 바로 확인해 드립니다.";
  return {
    metadataBase: new URL(ogImageBase),
    alternates: { canonical },
    title,
    description,
    keywords: [
      "무료 홈페이지 진단",
      "홈페이지 검색 진단",
      "구글 검색 노출",
      "네이버 검색 노출",
      "AI 검색 최적화",
      "홈페이지 점수",
      "홈페이지 점검",
      "쇼핑몰 검색 진단",
      "비자이토",
    ],
    openGraph: {
      title: "당신의 홈페이지는 몇 점일까요?",
      description,
      siteName: "무료 홈페이지 검색·AI 진단",
      locale: "ko_KR",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: "당신의 홈페이지는 몇 점일까요? 네이버·구글·AI 검색 노출 10초 무료 정밀 진단",
        },
      ],
      type: "website",
      url: canonical,
    },
    twitter: {
      card: "summary_large_image",
      title: "당신의 홈페이지는 몇 점일까요?",
      description,
      images: [ogImage],
    },
    // 3D 노트북·돋보기 전용 아이콘(대표님 제공, 바깥 흰 여백을 잘라 꽉 차게 가공).
    icons: {
      icon: [
        { url: "/seo-audit/icon-32.png?v=20261210", sizes: "32x32", type: "image/png" },
        { url: "/seo-audit/icon-192.png?v=20261210", sizes: "192x192", type: "image/png" },
        { url: "/seo-audit/icon-512.png?v=20261210", sizes: "512x512", type: "image/png" },
      ],
      shortcut: [{ url: "/favicon.ico?v=20261210", type: "image/png" }],
      apple: [{ url: "/seo-audit/apple-touch-icon.png?v=20261210", sizes: "180x180", type: "image/png" }],
    },
    manifest: "/seo-audit/manifest.webmanifest",
  };
}

const symptoms = [
  {
    tag: "한글이 깨짐",
    title: "한글이 물음표로 저장된 사이트",
    body: "검색엔진이 우리 상호를 물음표로 읽습니다. 손님이 정확한 이름으로 검색해도 사장님 가게가 안 나오는 첫 번째 이유입니다.",
  },
  {
    tag: "화면이 느림",
    title: "누르면 3초 넘게 하얀 화면",
    body: "기다리다 지친 손님은 뒤로 가기를 누릅니다. 그 손님은 옆 동네 사업장으로 갑니다. 무료입니다.",
  },
  {
    tag: "검색 안내판 없음",
    title: "검색엔진에 문을 닫아 둔 사이트",
    body: "검색 로봇에게 우리 가게를 어떻게 읽으라고 알려 주는 안내판이 없습니다. 로봇은 구조를 추측하다가 결국 돌아섭니다.",
  },
  {
    tag: "가게 지도 없음",
    title: "새 글을 아무도 못 찾는 사이트",
    body: "가게 지도가 없으면 새로 올린 글과 상품을 로봇이 하나하나 걸어 다니며 찾아야 합니다. 100개 페이지면 그만큼 늦게, 어쩌면 영영 못 찾습니다.",
  },
  {
    tag: "확대 막힘",
    title: "두 손가락 확대를 막아 둔 사이트",
    body: "40~60대 손님은 작은 글씨를 못 읽으면 그 자리에서 나갑니다. 매출이 새는 가장 조용한 구멍입니다.",
  },
  {
    tag: "공유 미리보기 없음",
    title: "카톡으로 보내면 깡통 링크",
    body: "제목도 소개 글도 사진도 없이 주소만 덩그러니 뜹니다. 받은 사람이 누를 이유가 없습니다. 광고비를 써도 여기서 끊깁니다.",
  },
] as const;

const beforeAfter = [
  { label: "한글 표시", before: "옛날 방식 · 한글 깨짐", after: "최신 표준 · 한글 그대로 읽힘" },
  { label: "검색 로봇", before: "안내판·가게 지도 없음", after: "정상 등록 · 검색엔진이 매일 방문" },
  { label: "검색 결과 설명", before: "설명 없음 · 제목만", after: "페이지마다 50~160자 소개" },
  { label: "휴대폰 화면", before: "작게 보임 · 확대 차단", after: "화면에 맞춤 · 확대 허용 · 홈 화면 설치" },
  { label: "공유", before: "주소만 덩그러니", after: "제목 · 소개 글 · 대표 사진" },
  { label: "새 소식", before: "공지 몇 개가 전부", after: "매일 자동 발행되는 글과 상품" },
] as const;

const industries = [
  {
    image: "/seo-audit/industries/stay.jpg",
    alt: "숙박업 전경 — 햇살 드는 객실",
    tag: "숙박 · 펜션",
    title: "빈 방은 사진이 아니라 검색에서 갈립니다",
    body: "‘지역 + 숙소’로 검색하는 손님에게 먼저 보여야 예약이 됩니다. 객실·주변 정보를 글로 쌓고, 각 글 끝에서 예약 문의를 받습니다.",
  },
  {
    image: "/seo-audit/industries/interior.jpg",
    alt: "인테리어 사업 예시 — 리모델링한 거실",
    tag: "인테리어 · 리모델링",
    title: "시공 사례가 매일 쌓이면 상담이 따라옵니다",
    body: "평형·지역·자재별 시공 사례를 꾸준히 올리면, 견적을 알아보는 손님이 검색으로 들어옵니다. 사진과 글을 같이 올리는 것이 핵심입니다.",
  },
  {
    image: "/seo-audit/industries/tax.jpg",
    alt: "세무·회계 사무실 예시 — 서류와 장부",
    tag: "세무 · 회계",
    title: "상담 전에 신뢰를 만드는 글",
    body: "신고 시즌·절세·창업 같은 주제로 정확한 정보를 올리면, 찾아오는 손님이 이미 신뢰를 갖고 문의합니다. 과장 없이 사실만 씁니다.",
  },
  {
    image: "/seo-audit/industries/auto.jpg",
    alt: "자동차 정비 사업 예시 — 정비소 작업장",
    tag: "자동차 · 정비",
    title: "지역 정비소를 찾는 손님에게 먼저",
    body: "차종·증상·지역으로 검색하는 손님은 바로 예약합니다. 증상별 안내 글과 상담 문의를 붙여 가까운 손님을 받습니다.",
  },
  {
    image: "/seo-audit/industries/clinic.jpg",
    alt: "병원·치과 예시 — 밝은 접수 공간",
    tag: "병원 · 치과",
    title: "진료 전에 검색하는 시대",
    body: "내원 전에 지역·진료과목으로 찾아봅니다. 과장 없이 진료 안내와 오시는 길을 잘 읽히게 정리하고, 예약 문의를 한 번에 받습니다.",
  },
  {
    image: "/seo-audit/industries/studio.jpg",
    alt: "스튜디오·촬영 사업 예시 — 조명과 배경지",
    tag: "스튜디오 · 촬영",
    title: "포트폴리오가 검색에 걸려야 예약이 됩니다",
    body: "사진만 올려서는 검색에 걸리지 않습니다. 촬영 종류·장소·가격대를 글로 정리하면, 예약을 결정한 손님이 바로 연락합니다.",
  },
] as const;

const shortformSteps = [
  { label: "블로그 글", detail: "이미 쌓인 글을 그대로 씁니다" },
  { label: "숏폼 대본", detail: "30~60초로 줄이고 자막·음성을 붙입니다" },
  { label: "9:16 영상", detail: "세로 규격으로 만들고 썸네일까지" },
  { label: "릴스 · 쇼츠 · 틱톡", detail: "같은 내용을 채널별로 동시에" },
] as const;

/** 하단 트래픽 순환망 — 대표님이 직접 운영하는 서비스만. DREAMTRIA·니오라는 제외한다. */
const networkSites = [
  {
    name: "온라인 세일즈맨 365",
    host: "bizaito.com/salesman365",
    icon: "/family-icons/bizaito.png",
    tone: "#315dff",
    summary: "Gmail 하나로 30개 언어 자동 블로그·무인 플랫폼을 까는 구축 서비스",
    tag: "대표 사업",
    href: "/salesman365",
    external: false,
  },
  {
    name: "숏폼 SaaS",
    host: "shortform.bizaito.com",
    icon: "/family-icons/shortform.png",
    tone: "#db2777",
    summary: "글과 사진을 9:16 숏폼 영상으로 바꿔 릴스·쇼츠에 올리는 도구",
    tag: "영상",
    href: "https://shortform.bizaito.com",
    external: true,
  },
  {
    name: "챌린지아",
    host: "play.bizaito.com",
    icon: "/family-icons/play.png",
    tone: "#7a42e8",
    summary: "가입 없이 하는 두뇌 게임. 어르신도 큰 글씨로 즐기는 PWA",
    tag: "게임",
    href: "https://play.bizaito.com",
    external: true,
  },
  {
    name: "지원금365",
    host: "fund.bizaito.com",
    icon: "/family-icons/funding365.png",
    tone: "#16a34a",
    summary: "회원가입 없이 찾는 정부지원금·지원사업 통합 검색",
    tag: "지원금",
    href: "https://fund.bizaito.com",
    external: true,
  },
  {
    name: "쇼핑 비자이토",
    host: "shopping.bizaito.com",
    icon: "/family-icons/shopping.png",
    tone: "#f97316",
    summary: "쿠팡파트너스·네이버 브랜드커넥트 상품을 매일 고르는 쇼핑 큐레이션",
    tag: "쇼핑",
    href: "https://shopping.bizaito.com",
    external: true,
  },
  {
    name: "백링크 시그널",
    host: "backlinksignal.com",
    icon: "/family-icons/backlink-signal.png",
    tone: "#0d9488",
    summary: "백링크 레이더로 SEO·AI 검색 인용 상태를 점검하는 도구",
    tag: "SEO",
    href: "https://backlinksignal.com",
    external: true,
  },
  {
    name: "오마이렌탈",
    host: "rental.bizaito.com",
    icon: "/family-icons/ohmyrental.png",
    tone: "#0ea5e9",
    summary: "가전·신차 장기렌트·인터넷/TV·휴대폰을 한 번에 비교하는 렌탈몰",
    tag: "렌탈",
    href: "https://rental.bizaito.com",
    external: true,
  },
  {
    name: "네오스툴즈 · 세금계산소",
    host: "tax.neostools.com",
    icon: "/family-icons/tax.png",
    tone: "#4f46e5",
    summary: "부가세·원천세·견적을 바로 계산하는 무료 세금 도구",
    tag: "무료 도구",
    href: "https://tax.neostools.com",
    external: true,
  },
  {
    name: "클릭뱅크 저널",
    host: "clickbank.bizaito.com",
    icon: "/family-icons/clickbank.png",
    tone: "#c2870f",
    summary: "해외 제휴 상품을 한국어로 검증해 소개하는 저널",
    tag: "글로벌",
    href: "https://clickbank.bizaito.com",
    external: true,
  },
  {
    name: "꽃바로",
    host: "flower.bizaito.com",
    icon: "/family-icons/kkotbaro.png",
    tone: "#e11d48",
    summary: "16개 언어로 주문하는 꽃배달 전문몰. 비회원 주문 가능",
    tag: "꽃배달",
    href: "https://flower.bizaito.com",
    external: true,
  },
] as const;

const steps = [
  { title: "1. 주소 입력", body: "가입 없이 주소만 넣습니다. 서버가 실제 페이지를 열어 봅니다." },
  { title: "2. 즉시 진단표", body: "100점 만점 점수와 5개 영역 O/X, 먼저 고칠 순서를 바로 보여 드립니다." },
  { title: "3. 상담 신청", body: "이 화면에서 바로 상담을 신청합니다. 진단 결과가 함께 접수됩니다." },
  { title: "4. 정리와 발행", body: "확정된 범위대로 고치고, 매일 글이 쌓이는 구조까지 붙입니다." },
] as const;

const faq = [
  {
    q: "정말 무료인가요?",
    a: "진단과 상담은 무료입니다. 업그레이드를 진행하실 때만 비용이 발생하고, 금액은 상담으로 범위를 확정한 뒤 안내드립니다.",
  },
  {
    q: "제 홈페이지를 어떻게 확인하나요?",
    a: "누구나 볼 수 있는 공개 주소의 첫 화면과, 검색 로봇이 보는 안내판·가게 지도 정보만 서버가 직접 열어 봅니다. 로그인하거나 자료를 내려받지 않습니다. 방문 기록·개인정보도 남기지 않습니다.",
  },
  {
    q: "진단 점수가 낮으면 꼭 새로 만들어야 하나요?",
    a: "아닙니다. 한글 표시 방식·검색 설정·휴대폰 화면 설정만 바로잡아도 점수가 크게 오릅니다. 새로 만드는 것이 나은 경우에만 그렇게 안내드립니다.",
  },
  {
    q: "검색 1위를 보장하나요?",
    a: "보장하지 않습니다. 검색 순위는 검색엔진이 정합니다. 저희는 검색엔진과 AI가 읽기 좋은 구조를 만들고, 매일 글이 쌓이게 하는 일을 합니다.",
  },
] as const;

export default function SeoAuditPage() {
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "BIZAITO 무료 홈페이지 진단",
    url: "https://www.bizaito.com/seo-audit",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "ko-KR",
    description:
      "홈페이지 주소만 넣으면 한글 표시·검색 노출·휴대폰 화면·공유·보안 상태를 실제로 확인해 100점 만점 점수와 항목별 진단표를 보여 주는 무료 도구입니다.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
    provider: {
      "@type": "Organization",
      name: company.legalName,
      url: "https://www.bizaito.com",
      email: company.email,
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="bg-white">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      {/* ── 히어로 + 진단 ─────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#f4f7ff_0%,#ffffff_62%,#ffffff_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 size-[320px] rounded-full bg-[radial-gradient(circle,rgba(49,93,255,0.18)_0%,rgba(255,255,255,0)_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-10 size-[280px] rounded-full bg-[radial-gradient(circle,rgba(219,39,119,0.14)_0%,rgba(255,255,255,0)_70%)]"
        />

        <Container className="relative pb-12 pt-10 sm:pb-16 sm:pt-14">
          <div className="mx-auto max-w-[52rem] text-center">
            {/* 2026-12-10 대표님 제공 전용 아이콘 — /seo-audit 의 얼굴로 쓴다. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="비자이토 무료 홈페이지 진단"
              className="mx-auto mb-3 size-[76px] rounded-[22px] shadow-[0_14px_34px_rgba(15,27,62,0.18)]"
              height={152}
              src="/seo-audit/icon-192.png"
              width={152}
            />
            <p className="inline-flex items-center gap-2 rounded-full border border-[#dbe4f7] bg-white/80 px-3.5 py-1.5 text-[11.5px] font-black tracking-[0.14em] text-[#123a8c] shadow-sm">
              <span aria-hidden="true" className="size-2 rounded-full bg-[linear-gradient(120deg,#315dff_0%,#db2777_100%)]" />
              BIZAITO · 무료 홈페이지 진단
            </p>

            <h1 className="mt-4 text-[2rem] font-black leading-[1.18] tracking-tight text-[#121a2e] sm:text-[2.7rem] lg:text-[3.1rem]">
              홈페이지 만들어 놓고,
              <br />
              <span className="bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_45%,#db2777_100%)] bg-clip-text text-transparent">
                지금 손님 옵니까?
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-[40rem] text-[16.5px] font-bold leading-8 text-[#3f4a5a] sm:text-[18px]">
              네이버도, 구글도, ChatGPT도 사장님 사이트를 모르고 있을 수 있습니다.
              <br className="hidden sm:block" />
              돈은 냈는데 검색에도 AI에도 없고, 카톡으로 보내면 설명 한 줄 없는 링크만 뜹니다.
            </p>
            <p className="mx-auto mt-2 max-w-[40rem] text-[15px] leading-7 text-[#5b6779]">
              광고비를 더 쓰기 전에, 주소만 넣고 5초만 확인해 보세요.
              <strong className="font-black text-[#18243a]"> 100점 만점 점수와 어디서 새는지</strong>를 그대로 보여 드립니다.
              가입도, 로그인도, 결제도 없습니다.
            </p>
          </div>

          <div className="mx-auto mt-7 max-w-[56rem]">
            <SeoAuditApp />
          </div>
        </Container>
      </section>

      {/* ── 실제로 잡히는 것 ─────────────────────────────────── */}
      <section className="border-y border-[#eef1f7] bg-[#fbfcff] py-12 sm:py-16">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#db2777]">REAL FINDINGS</p>
          <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2.1rem]">
            돈은 냈는데, 손님은 안 옵니다
          </h2>
          <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
            홈페이지가 고장 난 게 아닙니다. 화면은 멀쩡합니다. 문제는 <strong className="font-bold text-[#18243a]">검색엔진과 AI가 그 사이트를 읽지 못한다</strong>는 것입니다.
            아래 여섯 가지 중 하나라도 해당되면, 지금 손님은 조용히 경쟁사로 가고 있습니다.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {symptoms.map((item) => (
              <article
                className="rounded-2xl border border-[#e6ebf5] bg-white p-5 shadow-[0_10px_26px_rgba(15,27,62,0.05)]"
                key={item.tag}
              >
                <p className="inline-flex max-w-full break-all rounded-lg bg-[#f4f7ff] px-2.5 py-1 font-mono text-[11.5px] font-bold text-[#123a8c]">
                  {item.tag}
                </p>
                <h3 className="mt-2.5 text-[16.5px] font-black leading-6 text-[#121a2e]">{item.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-6 text-[#5b6779]">{item.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* ── 만든 사람 · 실전 증거 (문제 → 스토리 → 가치 → 마지막에 금액) ── */}
      <section className="border-y border-[#eef1f7] bg-[linear-gradient(160deg,#f7f4ff_0%,#f4f8ff_55%,#fff6fb_100%)] py-12 sm:py-16">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#7a42e8]">WHO IS BEHIND THIS</p>
          <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2.1rem]">
            광고 대행사가 아닙니다.
            <br className="sm:hidden" /> 저도 사장님처럼 장사하는 사람입니다
          </h2>

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <div className="grid gap-2.5 text-[15px] leading-7 text-[#3f4a5a]">
              <p className="break-keep">
                1인 사업자로 사이트 <strong className="font-black text-[#18243a]">10곳 넘게 직접 만들고 매일 굴립니다.</strong> 강의도
                하고, 이 진단 도구도 제가 만든 것입니다. 견적서만 보내고 연락이 끊기는 대행사와는 다릅니다.
              </p>
              <p className="break-keep">
                솔직히 말씀드리면 <strong className="font-black text-[#18243a]">제 사이트도 처음엔 엉망이었습니다.</strong> 한글이
                깨지고, 검색엔진이 들어오지 못하고, 카톡으로 보내면 설명 한 줄 없이 주소만 떴습니다. 그때마다 이 도구로 재고,
                하나씩 고쳤습니다.
              </p>
              <p className="break-keep">
                그래서 말이 아니라 숫자로 보여 드립니다. 아래 사이트는 전부 같은 방식으로 만들었고, 지금 이 화면의 진단 도구로
                직접 잰 점수입니다. 비자이토 본 사이트는 지금 <strong className="font-black text-[#067647]">100점</strong>입니다.
              </p>
              <a
                className="mt-1 inline-flex min-h-[52px] w-full max-w-[340px] items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-5 py-3 text-[15px] font-black text-white shadow-[0_10px_24px_rgba(49,93,255,0.28)] hover:brightness-105"
                href="#audit-start"
              >
                내 사이트 점수 확인하기 (무료)
                <span aria-hidden="true">↑</span>
              </a>
            </div>

            <div className="rounded-3xl border border-white bg-white/85 p-4 shadow-[0_14px_34px_rgba(15,27,62,0.07)]">
              <p className="text-[11.5px] font-black tracking-[0.14em] text-[#7a42e8]">실측 · 2026-12-10</p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {[
                  { value: "10+", label: "직접 만든 사이트" },
                  { value: "100점", label: "본 사이트 점수" },
                  { value: "3일", label: "작업 기간" },
                ].map((stat) => (
                  <div className="rounded-2xl bg-[#f7f9ff] px-1 py-2.5 text-center" key={stat.label}>
                    <p className="text-[17px] font-black leading-none text-[#123a8c]">{stat.value}</p>
                    <p className="mt-1 text-[10.5px] font-bold leading-4 text-[#5b6779]">{stat.label}</p>
                  </div>
                ))}
              </div>
              <ul className="mt-3 grid gap-1.5">
                {[
                  { name: "비자이토", score: 100 },
                  { name: "네오스툴즈", score: 94 },
                  { name: "오마이렌탈", score: 94 },
                  { name: "쇼핑 비자이토", score: 94 },
                  { name: "지원금365", score: 89 },
                  { name: "챌린지아", score: 83 },
                ].map((site) => (
                  <li className="flex items-center justify-between gap-2 border-b border-[#eef1f7] pb-1.5 last:border-b-0" key={site.name}>
                    <span className="text-[12.5px] font-bold text-[#3f4a5a]">{site.name}</span>
                    <span className={`text-[12.5px] font-black ${site.score >= 100 ? "text-[#067647]" : "text-[#1d4ed8]"}`}>
                      {site.score}점
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] leading-5 text-[#8290a8]">
                지어낸 숫자가 아닙니다. 나머지 사이트의 남은 몇 점도 지금 올리는 중입니다.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 업종별 활용 예시 ─────────────────────────────── */}
      <section className="py-12 sm:py-16">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#7a42e8]">IN THE FIELD</p>
          <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2.1rem]">
            이런 사업장이 먼저 바뀝니다
          </h2>
          <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
            숙박·인테리어·세무·자동차·병원·스튜디오처럼 <strong className="font-bold text-[#18243a]">손님이 검색해서 찾는 업종</strong>
            은, 홈페이지와 글이 얼마나 잘 읽히는지가 문의 수를 가릅니다.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((item) => (
              <article
                className="overflow-hidden rounded-3xl border border-[#e6ebf5] bg-white shadow-[0_14px_34px_rgba(15,27,62,0.07)]"
                key={item.tag}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={item.alt}
                  className="aspect-[4/3] w-full object-cover"
                  height={750}
                  loading="lazy"
                  src={item.image}
                  width={1000}
                />
                <div className="p-4 sm:p-5">
                  <p className="inline-flex rounded-full bg-[#f4f7ff] px-2.5 py-1 text-[11.5px] font-black text-[#123a8c]">
                    {item.tag}
                  </p>
                  <h3 className="mt-2 text-[16.5px] font-black leading-6 text-[#121a2e]">{item.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-6 text-[#5b6779]">{item.body}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-3 text-[12px] leading-5 text-[#8290a8]">
            사진은 업종 이해를 돕기 위한 예시 이미지입니다. 실제 구축 사례 화면은 상담 때 보여 드립니다.
          </p>
        </Container>
      </section>

      {/* ── 5대 진단 항목 ────────────────────────────────────── */}
      <section className="py-12 sm:py-16">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#123a8c]">WHAT WE CHECK</p>
          <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2.1rem]">
            무료로 봐드리는 5가지
          </h2>
          <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
            합쳐서 100점입니다. 점수보다 중요한 건 <strong className="font-bold text-[#18243a]">어디가 새고 있는지</strong>
            이고, 진단표는 그 순서까지 알려 드립니다.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(AUDIT_CATEGORY_META) as (keyof typeof AUDIT_CATEGORY_META)[]).map((key, index) => {
              const meta = AUDIT_CATEGORY_META[key];
              return (
                <article
                  className="rounded-2xl border border-[#e6ebf5] bg-white p-5 shadow-[0_10px_26px_rgba(15,27,62,0.05)]"
                  key={key}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="grid size-10 place-items-center rounded-xl bg-[linear-gradient(135deg,#eef3ff_0%,#f7f0ff_100%)] text-[18px]"
                    >
                      {meta.icon}
                    </span>
                    <span className="text-[11.5px] font-black tracking-[0.1em] text-[#8290a8]">0{index + 1}</span>
                  </div>
                  <h3 className="mt-2.5 text-[16.5px] font-black leading-6 text-[#121a2e]">{meta.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-6 text-[#5b6779]">{meta.hint}</p>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ── Before / After ───────────────────────────────────── */}
      <section className="border-y border-[#eef1f7] bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_100%)] py-12 sm:py-16">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#7a42e8]">BEFORE → AFTER</p>
          <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2.1rem]">
            같은 홈페이지라도,
            <br className="sm:hidden" /> 읽히는 방식이 다릅니다
          </h2>

          <div className="mt-6 overflow-hidden rounded-2xl border border-[#e6ebf5] bg-white">
            <div className="hidden grid-cols-[0.7fr_1fr_1fr] gap-3 border-b border-[#eef1f7] bg-[#f8faff] px-5 py-3 text-[12px] font-black tracking-[0.08em] text-[#8290a8] sm:grid">
              <span>항목</span>
              <span>지금 (구형 구조)</span>
              <span>업그레이드 후</span>
            </div>
            <ul>
              {beforeAfter.map((row) => (
                <li
                  className="grid gap-1.5 border-b border-[#f1f4fa] px-5 py-4 last:border-b-0 sm:grid-cols-[0.7fr_1fr_1fr] sm:items-center sm:gap-3"
                  key={row.label}
                >
                  <span className="text-[13.5px] font-black text-[#18243a]">{row.label}</span>
                  <span className="text-[13.5px] leading-6 text-[#8a94a6]">{row.before}</span>
                  <span className="text-[13.5px] font-semibold leading-6 text-[#067647]">{row.after}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-3 text-[12px] leading-5 text-[#8290a8]">
            검색 순위와 매출을 보장하지 않습니다. 검색엔진과 AI가 읽기 좋은 구조를 만들고, 글이 쌓이게 하는 일을 합니다.
          </p>
        </Container>
      </section>

      {/* ── 숏폼 확장 ─────────────────────────────────────── */}
      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid gap-8 rounded-[28px] border border-[#e6ebf5] bg-[linear-gradient(150deg,#fff7fb_0%,#f6f4ff_55%,#f4f9ff_100%)] p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-center">
            <div className="min-w-0">
              <p className="text-[12px] font-black tracking-[0.16em] text-[#db2777]">BLOG → SHORTS</p>
              <h2 className="mt-2 text-[1.55rem] font-black leading-[1.3] tracking-tight text-[#121a2e] sm:text-[2rem]">
                블로그 글, 영상으로도 나가야 합니다
              </h2>
              <p className="mt-2.5 max-w-[40rem] text-[14.5px] leading-7 text-[#4b5563]">
                같은 내용을 <strong className="font-black text-[#18243a]">9:16 숏폼 영상</strong>으로 다시 만들어
                릴스·쇼츠·틱톡에 올립니다. 글은 검색에 걸리고, 영상은 알고리즘에 걸립니다. 한 번 쓴 글을 두 번 일하게 만드는 것입니다.
              </p>

              <ol className="mt-4 grid gap-2 sm:grid-cols-2">
                {shortformSteps.map((step, index) => (
                  <li className="flex items-start gap-2.5 rounded-xl border border-white bg-white/85 px-3.5 py-3" key={step.label}>
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#7a42e8_0%,#db2777_100%)] text-[11.5px] font-black text-white">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-black leading-5 text-[#18243a]">{step.label}</p>
                      <p className="mt-0.5 text-[12.5px] leading-5 text-[#5b6779]">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  className="inline-flex min-h-[52px] items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(120deg,#7a42e8_0%,#db2777_100%)] px-5 py-3 text-[14.5px] font-black text-white shadow-[0_10px_24px_rgba(219,39,119,0.28)] hover:brightness-105"
                  href="https://shortform.bizaito.com"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  숏폼 SaaS 살펴보기
                  <span aria-hidden="true">↗</span>
                </a>
                <p className="text-[12px] text-[#8290a8]">shortform.bizaito.com · 별도 서비스입니다</p>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[220px] lg:mx-0">
              <div className="rounded-[26px] border-4 border-[#18243a] bg-[linear-gradient(160deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] p-2.5 shadow-[0_20px_44px_rgba(15,27,62,0.22)]">
                <div className="relative grid aspect-[9/16] place-items-center overflow-hidden rounded-[18px] bg-[linear-gradient(180deg,rgba(255,255,255,0.18)_0%,rgba(255,255,255,0.04)_100%)]">
                  <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(circle_at_50%_100%,rgba(255,255,255,0.35)_0%,rgba(255,255,255,0)_70%)]" />
                  <span
                    aria-hidden="true"
                    className="relative grid size-14 place-items-center rounded-full bg-white/85 text-[22px] text-[#18243a] shadow-lg"
                  >
                    ▶
                  </span>
                  <span className="absolute inset-x-3 bottom-3 rounded-lg bg-black/25 px-2 py-1.5 text-center text-[10.5px] font-black text-white">
                    9:16 · 자막 · 음성
                  </span>
                </div>
              </div>
              <p className="mt-2 text-center text-[11.5px] font-bold text-[#8290a8]">릴스 · 쇼츠 · 틱톡</p>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 진행 순서 ────────────────────────────────────────── */}
      <section className="py-12 sm:py-16">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#123a8c]">HOW IT WORKS</p>
          <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2.1rem]">
            진단부터 정리까지, 네 단계
          </h2>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li
                className="rounded-2xl border border-[#e6ebf5] bg-white p-5 shadow-[0_10px_26px_rgba(15,27,62,0.05)]"
                key={step.title}
              >
                <span className="grid size-9 place-items-center rounded-full bg-[linear-gradient(135deg,#315dff_0%,#7a42e8_100%)] text-[14px] font-black text-white">
                  {index + 1}
                </span>
                <h3 className="mt-2.5 text-[16px] font-black leading-6 text-[#121a2e]">{step.title}</h3>
                <p className="mt-1 text-[13.5px] leading-6 text-[#5b6779]">{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-col items-center gap-2">
            <a
              className="flex min-h-[62px] w-full max-w-[420px] items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_55%,#db2777_100%)] px-6 py-4 text-[17px] font-black text-white shadow-[0_12px_30px_rgba(49,93,255,0.3)] transition hover:brightness-105"
              href="#audit-start"
            >
              내 사이트 점수 확인하기 (무료)
              <span aria-hidden="true">↑</span>
            </a>
            <p className="text-[12px] text-[#8290a8]">주소만 넣으면 5초. 가입도 결제도 없습니다.</p>
          </div>
        </Container>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────── */}
      <section className="border-t border-[#eef1f7] bg-[#fbfcff] py-12 sm:py-16">
        <Container>
          <h2 className="text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2.1rem]">
            자주 묻는 질문
          </h2>
          <dl className="mt-5 grid gap-2.5">
            {faq.map((item) => (
              <div className="rounded-2xl border border-[#e6ebf5] bg-white p-5" key={item.q}>
                <dt className="text-[15.5px] font-black leading-6 text-[#121a2e]">Q. {item.q}</dt>
                <dd className="mt-1.5 text-[13.5px] leading-7 text-[#5b6779]">{item.a}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ── 트래픽 순환망 ───────────────────────────────────── */}
      <section className="border-y border-[#eef1f7] bg-[#fbfcff] py-12 sm:py-16">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#123a8c]">BIZAITO NETWORK</p>
          <h2 className="mt-2 text-[1.6rem] font-black leading-tight tracking-tight text-[#121a2e] sm:text-[2.1rem]">
            비자이토 트래픽 순환망
          </h2>
          <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
            직접 만들고 운영하는 서비스입니다. 한 곳에 들어온 손님이 다른 곳으로도 이어지고,
            각 사이트가 서로를 검색에서 밀어 줍니다.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {networkSites.map((site) => {
              const inner = (
                <>
                  <div className="flex items-center gap-3">
                    <span
                      className="grid size-12 shrink-0 place-items-center rounded-2xl border border-[#e6ebf5] bg-white p-1.5 shadow-[0_6px_16px_rgba(15,27,62,0.06)]"
                      style={{ boxShadow: `0 8px 20px ${site.tone}22` }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img alt={`${site.name} 아이콘`} className="size-full object-contain" height={48} loading="lazy" src={site.icon} width={48} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15px] font-black leading-5 text-[#121a2e]">{site.name}</p>
                      <p className="mt-0.5 break-all text-[11.5px] font-semibold text-[#8290a8]">{site.host}</p>
                    </div>
                    <span className="ml-auto shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-black" style={{ background: `${site.tone}14`, color: site.tone }}>
                      {site.tag}
                    </span>
                  </div>
                  <p className="mt-2.5 text-[13px] leading-6 text-[#5b6779]">{site.summary}</p>
                  <p className="mt-2 text-[12px] font-black text-[#123a8c]">
                    {site.external ? "바로 가기 ↗" : "자세히 보기 →"}
                  </p>
                </>
              );
              return site.external ? (
                <a
                  className="group rounded-2xl border border-[#e6ebf5] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#cfd9ee] hover:shadow-[0_14px_30px_rgba(15,27,62,0.09)]"
                  href={site.href}
                  key={site.name}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {inner}
                </a>
              ) : (
                <Link
                  className="group rounded-2xl border border-[#e6ebf5] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#cfd9ee] hover:shadow-[0_14px_30px_rgba(15,27,62,0.09)]"
                  href={site.href}
                  key={site.name}
                >
                  {inner}
                </Link>
              );
            })}
          </div>
          <p className="mt-3 text-[12px] leading-5 text-[#8290a8]">
            각 사이트는 별도로 운영됩니다. 아이콘은 각 서비스의 공식 파비콘을 그대로 사용했습니다.
          </p>
        </Container>
      </section>

      {/* ── 하단 · 법적 고지 ─────────────────────────────────── */}
      <footer className="border-t border-[#e2e8f0] bg-white">
        <Container className="min-w-0 py-8">
          <p className="text-[14px] font-black text-[#0b2540]">
            Powered by{" "}
            <Link className="text-[#123a8c] underline underline-offset-4 hover:text-[#315dff]" href="/salesman365">
              온라인 세일즈맨 365
            </Link>{" "}
            (BIZAITO)
          </p>
          <p className="mt-1.5 text-[12.5px] leading-6 text-[#8290a8]">
            24시간 자동 블로그·무인 플랫폼이 궁금하시면 위 링크에서 참고하실 수 있습니다. 이 화면의 진단·상담과는 별개입니다.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12.5px] font-semibold text-[#475569]">
            <Link className="hover:text-[#0369a1]" href="/legal#terms">
              이용약관
            </Link>
            <Link className="hover:text-[#0369a1]" href="/legal#privacy-policy">
              개인정보처리방침
            </Link>
            <Link className="hover:text-[#0369a1]" href="/faq">
              자주 묻는 질문
            </Link>
            <a
              className="font-black text-[#b45309] hover:text-[#92400e]"
              href="https://pf.kakao.com/_TxhpeX"
              rel="noopener noreferrer"
              target="_blank"
            >
              카카오톡 채널 ‘비자이토’
            </a>
            <a className="font-black text-[#123a8c] hover:text-[#315dff]" href={`mailto:${company.email}`}>
              {company.email}
            </a>
          </div>

          <dl className="mt-4 grid gap-x-6 gap-y-1.5 text-[11.5px] leading-5 text-[#64748b] sm:grid-cols-2 lg:grid-cols-3">
            {businessInfoRows.map((row) => (
              <div className="flex min-w-0 gap-2" key={row.label}>
                <dt className="shrink-0 font-semibold text-[#94a3b8]">{row.label}</dt>
                <dd className="min-w-0 break-all">{row.value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 text-[11.5px] leading-5 text-[#94a3b8]">
            진단은 누구나 볼 수 있는 공개 페이지(첫 화면·검색 안내판·가게 지도)만 읽습니다. 방문 기록·로그인 정보·개인정보는
            수집하지 않습니다. © {company.copyrightYear} {company.serviceName}. All rights reserved.
          </p>
        </Container>
      </footer>
    </div>
  );
}
