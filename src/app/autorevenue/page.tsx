import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { ShareButton } from "@/components/layout/share-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { company } from "@/config/company";
import {
  PUBLIC_BUILD_PRICE_LABEL,
  agencyComparisonNote,
  agencyComparisonRows,
  prohibitedIndustries,
  prohibitedIndustryNotice,
  publicPriceGateNote,
  revenueBlogVolumeHeadline,
  revenueBlogVolumeNote,
  revenueBlogVolumeRow,
} from "@/config/sales-policy";

import { LiveBoard } from "./live-board";
import { B2bPromo } from "@/components/b2b-promo";
import { SupportMail } from "@/components/support-mail";
import "./autorevenue.css";

/**
 * /autorevenue — 24시간 365일 100% 완전 자동 수익 플랫폼(수익형 블로그) 랜딩.
 *
 * 2026-12-14 대표님 지시(#78193 · #78264 · #78309).
 *  - 《마케팅 설계자》 순서 그대로: 강한 첫 문장 → 왜 블로그가 자산인가(복리 그래프)
 *    → 일반 대행사(빨강) vs 비자이토(파랑) 비교 → 가격(??? 원) → 배너 → 마지막 신청 버튼.
 *  - 구체 금액은 어디에도 쓰지 않는다. 가격 자리에는 `별도 상담 문의`만 둔다(#91214로 비용 비교 문구 제거).
 *  - 개발·기술 용어(AI·크롤러·API·DB·PWA·퍼널 등)는 한 글자도 쓰지 않는다.
 *    사장님이 얻는 결과와 혜택만 쉬운 말로 쓴다.
 *  - 첫 화면 최상단은 대표님이 직접 그려 주신 3D 그림 그대로 올린다(자르지 않는다).
 *  - 라이트 모드 기본, 머리말의 토글(소프트 다크 #1E2433) · 공유 버튼 · 바닥글 사업자 정보 포함.
 *
 * 법적 안전
 *  - 수익·검색 노출을 보장하지 않는다고 바닥글에 분명히 적는다.
 *  - 그래프·그림은 이해를 돕는 예시라고 밝힌다.
 *  - 비교는 일반적인 대행사 견적 기준이며 업체·범위에 따라 다르다고 적는다.
 */

/**
 * 신청 주소. `?ref=추천코드`로 들어오면 그 코드를 그대로 이어 붙인다(추천인 유지).
 *  · 코드가 없으면 기본값 OWNER.
 */
const DEFAULT_REF = "OWNER";
function applyUrlFor(ref: string): string {
  const code = (ref || DEFAULT_REF).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) || DEFAULT_REF;
  return `https://report.bizaito.com/join?ref=${encodeURIComponent(code)}`;
}

export const metadata: Metadata = {
  title: "24시간 365일 100% 완전 자동 수익 플랫폼 | 비자이토 수익형 블로그",
  description:
    "직장인 부업·N잡으로 시작하는 수익형 블로그. 저품질 예방과 검색 환경에 맞춰 하루 1편에서 20편까지 유동적으로 발행하며 글이 검색에 쌓입니다. 지금 바로 신청하세요.",
  keywords: [
    "돈 벌기",
    "고수익",
    "부업",
    "직장인 투잡",
    "N잡",
    "AI 수익화",
    "블로그 자동화",
    "무인 자동 수익",
    "수익형 블로그",
    "공인중개사 수익형 블로그",
    "카센터 수익형 블로그",
    "소상공인 수익형 블로그",
    "애드센스 수익형 블로그",
    "달러 벌기",
    "패시브 인컴",
    "은퇴 준비",
    "월세 수익",
    "AI 부업",
    "24시간 자동 수익",
    "make money online",
    "AI passive income",
    "automated blog monetization",
    "high-ticket affiliate marketing",
    "side hustle automation",
    "24/7 digital real estate",
  ],
  alternates: { canonical: "/autorevenue" },
  // /autorevenue 전용 아이콘 — 검정 바탕 로고가 어두운 탭에서 묻히지 않도록 파란 링을 두른 정사각 아이콘.
  icons: {
    icon: [
      { url: "/icons/autorevenue-favicon.ico", sizes: "any" },
      { url: "/icons/autorevenue-favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/autorevenue-favicon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/autorevenue-favicon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icons/autorevenue-favicon.ico",
    apple: [{ url: "/icons/autorevenue-apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    url: "https://www.bizaito.com/autorevenue",
    siteName: "비자이토",
    title: "24시간 365일 100% 완전 자동 수익 플랫폼 | 수익형 블로그",
    description:
      "직원 없이 24시간 365일 돌아가는 수익형 블로그. 저품질 예방과 검색 환경에 맞춰 하루 1편에서 20편까지 유동적으로 발행하며 글이 검색 자산이 됩니다.",
    images: [
      {
        // 2026-12-15(#91214): 카톡 미리보기에 옛 '온라인 부동산' 그림이 남아 있어
        // 새 수익형 블로그 그림으로 바꾸고 ?v= 로 카톡 캐시를 무력화한다.
        url: "/images/autorevenue-og-v2.jpg?v=20261215",
        width: 1200,
        height: 630,
        alt: "24시간 365일 100% 완전 자동 수익 플랫폼 · 수익형 블로그 · 비자이토",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "24시간 365일 100% 완전 자동 수익 플랫폼 | 수익형 블로그",
    description:
      "직원 없이 24시간 365일 돌아가는 수익형 블로그. 블로그가 내 자산이 되어 매일 손님을 데려옵니다.",
    images: ["/images/autorevenue-og-v2.jpg?v=20261215"],
  },
};

/** 하루 1편씩 올렸을 때 쌓이는 글 수(12개월). */
const cumulativePosts = [30, 60, 91, 121, 152, 182, 213, 243, 274, 304, 335, 365] as const;
/** 글 위에 겹겹이 얹히는 손님 수(같은 달, 눈덩이처럼 늘어나는 모양을 보여 주는 예시 값). */
const visitors = [6, 16, 30, 50, 78, 112, 155, 205, 265, 335, 415, 505] as const;

/**
 * 비교표 — 대표님 지시(#90376·#90377)로 발행량·글 퀄리티·비주얼·검색엔진 포맷을 앞세운다.
 * 문안은 `src/config/sales-policy.ts` 한 곳에서 /salesman365와 함께 쓴다.
 */
const comparisons = [
  // 발행량은 2026-12-20 대표님 지시(`[#132933]`·`[#132936]`)대로 "저품질 예방과 검색 환경에 맞춰 하루 1편에서 20편까지 유동적으로 발행"으로 앞세운다.
  ...agencyComparisonRows.map((row) =>
    row.id === "volume"
      ? { label: revenueBlogVolumeRow.label, bad: revenueBlogVolumeRow.bad, good: revenueBlogVolumeRow.good }
      : { label: row.label, bad: row.bad, good: row.good },
  ),
] as const;

const storyPoints = [
  {
    title: "글 쓰는 일에서 손을 뗐습니다",
    body: "매일 밤 글을 쓰고, 아침엔 영업 전화를 받던 시간. 이제 그 일은 시스템이 대신합니다.",
  },
  {
    title: "광고비를 태우지 않습니다",
    body: "돈을 내고 손님을 사오는 대신, 쌓인 글이 검색에서 손님을 데려옵니다.",
  },
  {
    title: "직장을 그만두지 않아도 됩니다",
    body: "퇴근 후 10분, 오늘 올라간 글만 확인하시면 됩니다.",
  },
] as const;

const operatingTracks = [
  {
    no: "01",
    title: "매일 자동으로 올라가는 글",
    /** 핵심 수치 한 줄 — 어르신·모바일에서도 바로 읽히게 크게(#91115·#91137) */
    stat: "저품질 예방 · 하루 1~20편 유동 발행",
    body:
      "업종과 지역의 황금 키워드를 한 번 잡아 두면, 비자이토만의 특급 비법 스킬로 내 도메인에 새 글을 올립니다. 저품질 예방과 검색 환경에 맞춰 하루 1편에서 20편까지 유동적으로 발행하며, 그 글이 검색 안에 쌓입니다. 글은 사라지지 않고, 쌓인 만큼 검색에서 발견될 자리가 늘어납니다.",
    tags: ["저품질 예방 · 하루 1~20편 유동 발행", "황금 키워드 포진", "비자이토만의 특급 비법 스킬로 포스팅", "전 세계 언어 자동 번역"],
  },
  {
    no: "02",
    title: "수익형 계산기로 손님을 붙잡습니다",
    body:
      "대출 이자, 보험료, 부가세, 연금처럼 매달 검색되는 주제에 계산기를 붙여 둡니다. 계산하러 온 손님이 관련 글을 읽고, 그 흐름이 광고와 제휴 상품으로 이어집니다. 글만 있는 블로그보다 머무는 시간이 길고, 다시 찾아오는 비율도 높습니다.",
    tags: ["무료 계산기", "검색 유입", "체류·재방문"],
  },
  {
    no: "03",
    title: "수익은 한 곳에 기대지 않습니다",
    body:
      "국내 디스플레이 광고 수익, 해외 제휴 마케팅 수익, 자체 상품 판매를 함께 붙입니다. 한 채널의 단가가 떨어져도 다른 채널이 받쳐 주고, 원화와 달러 수익이 같이 들어오는 구조입니다. 수익원이 늘어날수록 한 번의 변동에 흔들리지 않습니다.",
    tags: ["디스플레이 광고", "해외 제휴", "자체 상품"],
  },
] as const;

const revenueSteps = [
  {
    step: "1단계",
    title: "글을 쌓는다",
    body:
      "처음 1~3개월은 씨앗 구간입니다. 검색에 잡히기까지 시간이 걸리므로 조용합니다. 대신 이 기간에 쌓은 글이 이후 모든 수익의 바닥이 됩니다.",
  },
  {
    step: "2단계",
    title: "검색에서 발견된다",
    body:
      "6개월쯤부터 글 하나에 붙는 검색어가 늘어납니다. 한 편이 여러 검색어에서 걸리기 시작하면, 새로 쓰는 글보다 먼저 쓴 글이 손님을 데려옵니다.",
  },
  {
    step: "3단계",
    title: "여러 곳에서 수익이 들어온다",
    body:
      "광고, 제휴, 자체 상품이 같은 방문자에게서 각각 수익을 냅니다. 한 사람이 세 번 결제하는 구조가 아니라, 같은 유입을 세 갈래로 나눠 받는 구조입니다.",
  },
] as const;

const whyNow = [
  {
    title: "쌓이는 시간이 곧 순위입니다",
    body: "검색은 오래된 글을 신뢰합니다. 1년을 먼저 쌓아 둔 곳과 같은 자리에 서려면, 그만큼의 시간이 필요합니다.",
  },
  {
    title: "광고비는 계속 오릅니다",
    body: "클릭당 비용은 해마다 올라갑니다. 광고를 끄면 손님이 끊기지만, 쌓인 글은 광고를 끄지 않아도 남습니다.",
  },
  {
    title: "AI 검색 시대에도 글이 답입니다",
    body: "AI가 답을 만들수록, 그 답의 근거가 되는 원문 글이 더 중요해집니다. 내 도메인에 쌓인 글이 그 근거가 됩니다.",
  },
] as const;

const faq = [
  {
    q: "추천인 제도가 있던데 다단계인가요?",
    a: "아닙니다. 하위 단계 수당 없이 본인 사이트 수익만 정산되는 1인 온라인 자산이며, 1회 소개 감사금만 있습니다.",
  },
  {
    q: "직장을 다니면서도 할 수 있나요?",
    a: "네. 신청서만 쓰시면 세팅과 글 올리기는 저희가 맞습니다. 퇴근길에 휴대폰으로 오늘 올라간 글만 확인하시면 됩니다.",
  },
  {
    q: "얼마인가요?",
    a: "업종과 규모에 따라 달라서 금액을 먼저 정해 두지 않았습니다. 신청서를 남겨 주시면 범위에 맞춰 한 번에 안내드립니다.",
  },
  {
    q: "언제부터 손님이 오나요?",
    a: "처음 1~3개월은 글을 쌓는 씨앗 구간이라 조용합니다. 6개월 차부터는 저품질 예방과 검색 환경에 맞춰 하루 1편에서 20편까지 유동적으로 발행하며 빨라집니다. 다만 검색 순위와 수익은 시장 상황에 따라 달라지므로 보장하지 않습니다.",
  },
  {
    q: "그만두면 사이트는 어떻게 되나요?",
    a: "도메인과 사이트는 처음부터 신청하신 분 이름으로 만들기 때문에, 그만두셔도 그때까지 쌓인 글과 사이트는 그대로 남습니다.",
  },
  {
    q: "해외 손님이나 달러 수익도 가능한가요?",
    a: "전 세계 언어로 보이기 때문에 해외 손님이 들어오고, 해외 제휴·광고 수익도 함께 쌓이는 구조입니다. 다만 환율과 광고 단가에 따라 달라집니다.",
  },
] as const;

const disclaimers = [
  "이 페이지의 그래프와 그림은 이해를 돕기 위한 예시이며, 실제 결과와 다를 수 있습니다.",
  "수익과 검색 노출은 업종·상품·시장 상황에 따라 달라지며, 특정 수익이나 순위를 보장하지 않습니다.",
  "표시된 비용은 업종·규모·조건에 따라 달라집니다.",
  "발행 편수는 선택한 구성(사이트 수·하루 발행량)에 따라 달라집니다.",
  "비교는 일반적인 블로그 대행사 견적을 기준으로 한 것이며, 업체와 작업 범위에 따라 다를 수 있습니다.",
  prohibitedIndustryNotice,
] as const;

/** 12개월 눈덩이 곡선 — 점들을 부드럽게 잇는 선으로 그린다. */
function buildCurvePath(values: readonly number[]): string {
  const max = Math.max(...values);
  const step = 100 / values.length;
  const points = values.map((value, index) => ({
    x: step * (index + 0.5),
    y: 94 - (value / max) * 84,
  }));

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const current = points[index];
    const next = points[index + 1];
    const controlX = (current.x + next.x) / 2;
    path += ` C ${controlX.toFixed(2)} ${current.y.toFixed(2)}, ${controlX.toFixed(2)} ${next.y.toFixed(2)}, ${next.x.toFixed(2)} ${next.y.toFixed(2)}`;
  }
  return path;
}

export default async function AutorevenuePage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const rawRef = Array.isArray(params.ref) ? params.ref[0] : params.ref;
  const APPLY_URL = applyUrlFor((rawRef ?? "").trim());
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "비자이토 수익형 블로그",
    serviceType: "24시간 365일 완전 자동 수익 플랫폼",
    description:
      "직원 없이 24시간 365일 돌아가는 수익형 블로그. 블로그가 내 자산이 되어 매일 손님을 데려옵니다.",
    provider: {
      "@type": "Organization",
      name: company.legalName,
      url: "https://www.bizaito.com",
      email: company.email,
    },
    areaServed: "Worldwide",
    url: "https://www.bizaito.com/autorevenue",
  };

  const curvePath = buildCurvePath(visitors);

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
    <div className="arev min-w-0 overflow-x-hidden">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      {/* ── 머리말: 로고 · 밝기 전환 · 공유 ───────────────────────── */}
      <div className="ar-topbar">
        <div className="ar-topbar-inner">
          <Logo />
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <ThemeToggle />
            <ShareButton />
          </div>
        </div>
      </div>

      {/* ── 첫 화면: 3D 그림 → 후킹 문장 → 신청 버튼 ───────────────── */}
      <section className="px-4 pb-10 pt-4 sm:pt-6">
        <div className="mx-auto w-full max-w-[46rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt="24시간 365일 100% 완전 자동 수익 플랫폼 · 수익형 블로그"
            className="ar-hero-img"
            decoding="async"
            fetchPriority="high"
            height={1672}
            src="/images/autorevenue-hero.jpg"
            width={941}
          />

          {/* 배너 바로 아래, 배너와 같은 폭의 실시간 현황판 + 회원 다이얼 */}
          <div className="mt-3">
            <LiveBoard />
          </div>

          <div className="mt-7 text-center">
            <p className="ar-eyebrow">자동 수익 솔루션 · 수익형 블로그</p>

            <h1 className="ar-h1 mt-4 text-[2.15rem] sm:text-[3.1rem]">
              24시간 365일
              <br />
              <span className="ar-h1-accent">100% 완전 자동</span> 수익 플랫폼
            </h1>

            <p className="ar-lead mx-auto mt-5 max-w-[34rem] text-[1.02rem] font-semibold leading-[1.72] sm:text-[1.16rem]">
              직원은 없습니다. 월급도 없습니다.
              <br />
              그런데 내 가게는 <strong className="font-extrabold text-[var(--ar-ink)]">밤 11시에도</strong> 손님을
              받습니다.
            </p>

            <p className="mt-3 text-[0.86rem] font-bold text-[var(--ar-brand)]">
              직장인 부업 · N잡 · 투잡 · 패시브 인컴 · 은퇴 준비
            </p>

            <p className="mt-2 text-[0.88rem] font-semibold text-[var(--ar-muted)]">
              공인중개사 수익형 블로그 · 카센터 수익형 블로그 · 소상공인 수익형 블로그 · 애드센스 수익형 블로그
            </p>

            <div className="mt-10">
              <a className="ar-cta" href={APPLY_URL} rel="noopener">
                지금 바로 수익형 블로그 신청하기
                <span aria-hidden="true">→</span>
              </a>
              <p className="mt-2.5 text-[0.8rem] font-semibold text-[var(--ar-muted)]">
                신청서는 1분이면 끝납니다
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 핵심 수치: 저품질 예방 · 하루 1~20편 유동 발행 ─────────── */}
      <section className="px-4 pb-6 pt-2 sm:pb-8">
        <div className="mx-auto w-full max-w-[46rem]">
          <div className="ar-stat-band">
            <p className="ar-stat-num">1~20편</p>
            <p className="ar-stat-label">{revenueBlogVolumeHeadline}</p>
            <p className="ar-stat-sub">{revenueBlogVolumeNote}</p>
          </div>
        </div>
      </section>

      {/* ── 한눈에 보는 구조: 무엇이 어떻게 돌아가는가 ─────────────── */}
      <section className="px-4 py-14 sm:py-20">
        <div className="mx-auto w-full max-w-[46rem]">
          <p className="ar-eyebrow">한눈에 보는 구조</p>
          <h2 className="ar-h1 mt-4 text-[1.7rem] sm:text-[2.35rem]">
            세 가지가 같이 돌아갑니다
          </h2>
          <p className="ar-lead mt-5 text-[1rem] font-medium leading-[1.95] sm:text-[1.08rem]">
            첫째, 매일 새 글이 내 도메인에 쌓입니다. 업종과 지역 키워드를 잡아 두면 시스템이 글을 쓰고,
            올리고, 전 세계 언어로 옮깁니다. 둘째, 그 글 옆에 사람들이 자주 찾는 계산기를 붙여 둡니다.
            대출 이자, 보험료, 부가세, 연금처럼 매달 검색되는 주제라 손님이 끊기지 않습니다.
            셋째, 그렇게 모인 방문자를 국내 광고 수익, 해외 제휴 수익, 자체 상품 판매로 나눠 받습니다.
            한 곳이 흔들려도 다른 곳이 받쳐 주는 구조입니다.
          </p>
          <p className="ar-lead mt-4 text-[1rem] font-medium leading-[1.95] sm:text-[1.08rem]">
            사람이 매일 해야 하는 일은 없습니다. 방향을 한 번 정하면 글은 계속 쌓이고,
            사장님은 퇴근길에 오늘 올라간 글과 들어온 수익만 확인하시면 됩니다.
          </p>
        </div>
      </section>

      {/* ── 왜 블로그가 돈이 되는가 + 복리 그래프 ──────────────────── */}
      <section className="ar-wash px-4 py-16 sm:py-24">
        <div className="mx-auto w-full max-w-[46rem]">
          <p className="ar-eyebrow">왜 블로그가 돈이 되는가</p>
          <h2 className="ar-h1 mt-4 text-[1.7rem] sm:text-[2.35rem]">
            월급은 쓰면 없어지지만,
            <br />
            블로그는 <span className="ar-h1-accent">쌓입니다.</span>
          </h2>
          <p className="ar-lead mt-4 text-[1rem] font-medium leading-[1.95] sm:text-[1.08rem]">
            블로그는 24시간 열려 있는 <strong className="font-bold text-[var(--ar-ink)]">내 가게</strong>입니다.
            한 번 올린 글은 한 달, 1년이 지나도 손님을 데려옵니다. 광고비를 다시 내지 않아도 됩니다.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { title: "쌓이는 자산", body: "글 1편은 하루 지나도 사라지지 않습니다. 내 땅에 세운 간판입니다." },
              { title: "복리로 늘어나는 손님", body: "글이 늘면 검색에서 발견될 자리도 함께 늘어납니다." },
              { title: "멈추지 않는 일꾼", body: "잠든 사이에도, 명절에도 계속 일합니다." },
            ].map((item) => (
              <div className="ar-card p-5" key={item.title}>
                <p className="text-[0.98rem] font-extrabold tracking-[-0.02em] text-[var(--ar-ink)]">{item.title}</p>
                <p className="ar-lead mt-2.5 text-[0.86rem] font-medium leading-[1.9]">{item.body}</p>
              </div>
            ))}
          </div>

          {/* 복리 누적 그래프 */}
          <div className="ar-card mt-8 p-5 sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-[0.95rem] font-extrabold tracking-[-0.02em] text-[var(--ar-ink)]">
                  글을 쌓을수록 커지는 자산
                </p>
                <p className="ar-lead mt-1 text-[0.8rem] font-semibold">하루 1편씩, 1년이면 365편</p>
              </div>
              <p className="text-[0.72rem] font-bold text-[var(--ar-muted)]">예시 그림</p>
            </div>

            <div className="ar-chart mt-4">
              <div className="ar-bars">
                {cumulativePosts.map((count, index) => (
                  <div
                    className="ar-bar"
                    key={count}
                    style={{ height: `${Math.max(6, (count / cumulativePosts[cumulativePosts.length - 1]) * 92)}%` }}
                    title={`${index + 1}개월 · 글 ${count}편`}
                  />
                ))}
              </div>
              <svg
                aria-hidden="true"
                className="ar-curve"
                preserveAspectRatio="none"
                viewBox="0 0 100 100"
              >
                <path
                  d={curvePath}
                  fill="none"
                  stroke="var(--ar-gold)"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>

            <div className="ar-month-row" aria-hidden="true">
              {cumulativePosts.map((count, index) => (
                <span key={count}>{index + 1 === 1 || (index + 1) % 3 === 0 ? `${index + 1}개월` : "·"}</span>
              ))}
            </div>

            <div className="ar-legend mt-3.5">
              <span>
                <i className="sw-bar" /> 쌓인 글
              </span>
              <span>
                <i className="sw-line" /> 찾아오는 손님
              </span>
            </div>

            <p className="ar-lead mt-3 text-[0.8rem] font-medium leading-[1.6]">
              쌓인 글 위에 손님이 겹겹이 얹힙니다. 처음 석 달은 조용하지만, 6개월을 넘기면 손님이 눈덩이처럼
              늘어납니다.
            </p>
          </div>
        </div>
      </section>

      {/* ── 실제 운영 구조: 매일 자동 글 · 계산기 · 글로벌 다각화 ───── */}
      <section className="ar-wash px-4 py-16 sm:py-24">
        <div className="mx-auto w-full max-w-[46rem]">
          <p className="ar-eyebrow">실제 운영 구조</p>
          <h2 className="ar-h1 mt-4 text-[1.7rem] sm:text-[2.35rem]">
            수익은 이렇게 만들어집니다
          </h2>
          <p className="ar-lead mt-5 text-[1rem] font-medium leading-[1.95] sm:text-[1.08rem]">
            한 사람이 하루에 다 할 수 없는 일을 세 갈래로 나눠 시스템에 맡깁니다.
            어느 하나만 돌아가도 손해가 아니고, 셋이 겹치면 훨씬 단단해집니다.
          </p>

          <div className="mt-10 grid gap-4">
            {operatingTracks.map((track) => (
              <div className="ar-card p-5 sm:p-7" key={track.no}>
                <div className="flex items-start gap-3">
                  <span className="ar-track-no" aria-hidden="true">{track.no}</span>
                  <div className="min-w-0">
                    <p className="text-[1.05rem] font-extrabold tracking-[-0.02em] text-[var(--ar-ink)]">
                      {track.title}
                    </p>
                    {"stat" in track && track.stat ? (
                      <p className="mt-3 text-[1.08rem] font-extrabold leading-[1.55] tracking-[-0.01em] text-[var(--ar-good)]">
                        {track.stat}
                      </p>
                    ) : null}
                    <p className="ar-lead mt-3 text-[0.95rem] font-medium leading-[1.95]">{track.body}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {track.tags.map((tag) => (
                        <span className="ar-chip" key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="ar-card mt-8 p-5 sm:p-7">
            <p className="text-[1rem] font-extrabold tracking-[-0.02em] text-[var(--ar-ink)]">
              수익이 쌓이는 순서
            </p>
            <ol className="mt-6 grid gap-5">
              {revenueSteps.map((item) => (
                <li className="flex gap-3.5" key={item.step}>
                  <span className="ar-step-dot" aria-hidden="true">{item.step}</span>
                  <div className="min-w-0">
                    <p className="text-[0.94rem] font-extrabold text-[var(--ar-ink)]">{item.title}</p>
                    <p className="ar-lead mt-1.5 text-[0.9rem] font-medium leading-[1.9]">{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── 왜 지금 시작해야 하는가 ──────────────────────────────── */}
      <section className="px-4 py-16 sm:py-24">
        <div className="mx-auto w-full max-w-[46rem]">
          <p className="ar-eyebrow">왜 지금인가</p>
          <h2 className="ar-h1 mt-4 text-[1.7rem] sm:text-[2.35rem]">
            검색 자산은
            <br />
            시작한 날부터 쌓입니다
          </h2>
          <p className="ar-lead mt-5 text-[1rem] font-medium leading-[1.95] sm:text-[1.08rem]">
            블로그 수익은 오늘 쓰고 내일 받는 구조가 아닙니다. 글이 쌓인 기간만큼 검색에서 자리를 잡습니다.
            그래서 1년 뒤에 시작하면, 1년을 먼저 쌓아 둔 곳과 같은 줄에 서기 어렵습니다.
            반대로 오늘 시작하면 내년 이맘때 365편이 내 도메인에 남아 있습니다.
          </p>

          <div className="mt-9 grid gap-4 sm:grid-cols-3">
            {whyNow.map((item) => (
              <div className="ar-wash ar-card p-5" key={item.title}>
                <p className="text-[0.96rem] font-extrabold tracking-[-0.02em] text-[var(--ar-ink)]">{item.title}</p>
                <p className="ar-lead mt-2.5 text-[0.88rem] font-medium leading-[1.9]">{item.body}</p>
              </div>
            ))}
          </div>

          <p className="ar-lead mt-8 text-[0.88rem] font-semibold leading-[1.9]">
            다만 검색 노출과 수익은 시장 상황에 따라 달라집니다. 이 페이지는 구조를 설명하는 것이지,
            특정 금액이나 순위를 약속하는 것이 아닙니다.
          </p>
        </div>
      </section>

      {/* ── 스토리: 지쳐 있던 분들의 이야기 ───────────────────────── */}
      <section className="px-4 py-16 sm:py-24">
        <div className="mx-auto w-full max-w-[46rem]">
          <p className="ar-eyebrow">이런 분들이 멈춥니다</p>
          <h2 className="ar-h1 mt-4 text-[1.7rem] sm:text-[2.35rem]">
            지쳐서 그만두고 싶었던
            <br />
            <span className="ar-h1-accent">바로 그 자리</span>입니다.
          </h2>
          <p className="ar-lead mt-4 text-[1rem] font-medium leading-[1.95] sm:text-[1.08rem]">
            직접 글을 쓰고, 손님을 찾아다니고, 광고비를 태우는 방식은 몸이 있어야만 돌아갑니다.
            병원에 가는 날, 명절, 아이가 아픈 날엔 수입도 같이 멈춥니다. 야근하고 돌아와서
            또 글을 쓰는 부업·투잡이 버티기 어려운 이유입니다.
            <br />
            <br />
            비자이토는 그 일을 시스템에 넘겼습니다. 사람은 방향만 정하고, 글은 매일 쌓입니다.
          </p>

          <div className="mt-9 grid gap-4 sm:grid-cols-3">
            {storyPoints.map((item) => (
              <div className="ar-wash ar-card p-5" key={item.title}>
                <p className="text-[0.96rem] font-extrabold tracking-[-0.02em] text-[var(--ar-ink)]">{item.title}</p>
                <p className="ar-lead mt-2.5 text-[0.85rem] font-medium leading-[1.9]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 비교: 일반 대행사(빨강) vs 비자이토(파랑) ──────────────── */}
      <section className="px-4 py-16 sm:py-24">
        <div className="mx-auto w-full max-w-[46rem]">
          <p className="ar-eyebrow">왜 비자이토인가</p>
          <h2 className="ar-h1 mt-4 text-[1.7rem] sm:text-[2.35rem]">
            같은 돈이면,
            <br />
            <span className="ar-h1-accent">남는 것이 달라야</span> 합니다.
          </h2>

          <div className="ar-cmp-head mt-6">
            <div className="ar-cmp-title ar-cmp-title-bad">
              일반 블로그 대행사
              <br />
              <span className="text-[0.78rem] font-bold opacity-80">돈만 나가고 끝</span>
            </div>
            <div className="ar-cmp-title ar-cmp-title-good">
              비자이토 수익형 블로그
              <br />
              <span className="text-[0.78rem] font-bold opacity-80">내 자산으로 남음</span>
            </div>
          </div>

          <div className="mt-4">
            {comparisons.map((row) => (
              <div className="ar-cmp-row" key={row.label}>
                <p className="ar-cmp-label">{row.label}</p>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <div className="ar-cmp-cell ar-cmp-bad">
                    <span aria-hidden="true" className="mr-1">
                      ✕
                    </span>
                    {row.bad}
                  </div>
                  <div className="ar-cmp-cell ar-cmp-good">
                    <span aria-hidden="true" className="mr-1">
                      ✓
                    </span>
                    {row.good}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[0.78rem] font-semibold leading-[1.8] text-[var(--ar-muted)]">
            {agencyComparisonNote}
          </p>

          <div className="mt-3 rounded-2xl border border-[var(--ar-line)] bg-white px-4 py-3.5">
            <p className="text-[0.86rem] font-extrabold leading-[1.7] text-[var(--ar-ink)]">
              {prohibitedIndustryNotice}
            </p>
            <p className="mt-1 text-[0.76rem] font-semibold leading-[1.7] text-[var(--ar-muted)]">
              {prohibitedIndustries.join(" · ")}
            </p>
          </div>
        </div>
      </section>

      {/* ── 가격: 숫자는 물음표로만 ───────────────────────────────── */}
      <section className="ar-wash px-4 py-16 sm:py-24">
        <div className="mx-auto w-full max-w-[46rem] text-center">
          <p className="ar-eyebrow">비용</p>
          <h2 className="ar-h1 mt-4 text-[1.7rem] sm:text-[2.35rem]">
            숫자 하나로
            <br />
            끝냅니다.
          </h2>

          <div className="ar-card mx-auto mt-6 max-w-[32rem] px-5 py-8">
            <p className="ar-price-quote">{PUBLIC_BUILD_PRICE_LABEL}</p>
            <p className="ar-price-note mt-3">금액은 상담에서 정합니다</p>
            <p className="ar-lead mx-auto mt-4 max-w-[24rem] text-[0.92rem] font-medium leading-[1.9]">
              {publicPriceGateNote}
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {["전 세계 언어", "내 도메인", "무인 가동", "모든 업종"].map((chip) => (
                <span className="ar-chip" key={chip}>
                  {chip}
                </span>
              ))}
            </div>
          </div>

          <p className="mt-4 text-[0.8rem] font-semibold text-[var(--ar-muted)]">
            매달 나가는 광고비와 직원 월급을 생각하면, 남는 돈이 다릅니다.
          </p>
        </div>
      </section>

      {/* ── 움직이는 배너 ─────────────────────────────────────────── */}
      <section className="px-4 py-14 sm:py-20">
        <div className="mx-auto w-full max-w-[46rem]">
          <a aria-label="수익형 블로그 신청하러 가기" className="block w-full" href={APPLY_URL} rel="noopener">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="24시간 365일 100% 완전 자동 수익 플랫폼 · 수익형 블로그 · 지금 신청하기"
              className="ar-banner mx-auto block w-full"
              height={281}
              loading="lazy"
              src="/images/autorevenue-banner.gif"
              width={1600}
            />
          </a>
        </div>
      </section>

      {/* ── 자주 묻는 질문 ────────────────────────────────────────── */}
      <section className="ar-wash px-4 py-16 sm:py-24">
        <div className="mx-auto w-full max-w-[46rem]">
          <p className="ar-eyebrow">자주 묻는 질문</p>
          <h2 className="ar-h1 mt-4 text-[1.55rem] sm:text-[2.1rem]">
            신청 전에 가장 많이 물어보시는 것
          </h2>

          <div className="mt-5 grid gap-2">
            {faq.map((item) => (
              <details className="ar-card px-4 py-3.5" key={item.q}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[0.95rem] font-extrabold leading-[1.55] text-[var(--ar-ink)]">
                  <span className="min-w-0">{item.q}</span>
                  <span aria-hidden="true" className="shrink-0 text-[var(--ar-brand)]">
                    +
                  </span>
                </summary>
                <p className="ar-lead mt-2 text-[0.88rem] font-medium leading-[1.95]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── 마지막 신청 버튼 ──────────────────────────────────────── */}
      <section className="px-4 pb-12 pt-4 sm:pb-16" id="apply">
        <div className="mx-auto w-full max-w-[46rem]">
          <div className="ar-wash ar-card px-5 py-8 text-center sm:px-8 sm:py-10">
            <h2 className="ar-h1 text-[1.6rem] sm:text-[2.2rem]">
              오늘 신청하면,
              <br />
              오늘 <span className="ar-h1-accent">내 땅</span>이 생깁니다.
            </h2>

            <div className="mt-6 flex w-full flex-col items-center">
              <a aria-label="수익형 블로그 신청하러 가기" className="block w-full" href={APPLY_URL} rel="noopener">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt="24시간 365일 100% 완전 자동 수익 플랫폼 · 수익형 블로그 · 지금 신청하기"
                  className="ar-banner mx-auto block w-full"
                  height={281}
                  loading="lazy"
                  src="/images/autorevenue-banner-alt.gif"
                  width={1600}
                />
              </a>
            </div>

            <div className="mx-auto mt-6 w-full max-w-[30rem]">
              <a className="ar-cta ar-cta-big" href={APPLY_URL} rel="noopener">
                <span className="block whitespace-nowrap text-[15px] leading-none sm:text-[1.16rem]">
                  <span className="sm:hidden">수익형 블로그 신청하기</span>
                  <span className="hidden sm:inline">지금 바로 수익형 블로그 신청하기</span>
                </span>
                <span aria-hidden="true" className="shrink-0">→</span>
              </a>
              <p className="mt-3 text-[0.82rem] font-semibold text-[var(--ar-muted)]">
                1분이면 끝납니다. 신청 후 담당자가 조건을 안내드리고, 그때 결정하셔도 됩니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2026-12-20 대표님 최종 확정(`[#133112]`) — 푸터 법적 고지 바로 위, 운영사 안내 박스 1장. */}
      <section className="px-4 pb-4">
        <div className="mx-auto w-full max-w-[46rem]">
          <B2bPromo />
        </div>
      </section>

      {/* ── 바닥글: 사업자 정보 · 약관 · 고지 ─────────────────────── */}
      <footer className="ar-foot px-4 py-9">
        <div className="mx-auto w-full max-w-[46rem]">
          <dl className="grid gap-1 sm:grid-cols-2">
            <div className="flex gap-1.5">
              <dt className="font-bold">상호</dt>
              <dd>{company.legalName}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold">대표</dt>
              <dd>{company.representative}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold">사업자등록번호</dt>
              <dd>{company.businessNumber}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold">통신판매업 신고</dt>
              <dd>{company.mailOrderNumber}</dd>
            </div>
            <div className="flex gap-1.5 sm:col-span-2">
              <dt className="font-bold">주소</dt>
              <dd className="min-w-0">{company.address}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold">이메일</dt>
              <dd>
                <SupportMail email={company.email} />
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold">전화</dt>
              <dd>{company.phone}</dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-bold">
            <Link href="/terms">이용약관</Link>
            <Link href="/privacy">개인정보처리방침</Link>
            <Link href="/contact">문의하기</Link>
          </div>

          <ul className="mt-4 grid gap-1.5">
            {disclaimers.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          <p className="mt-4 font-bold">
            © {company.copyrightYear} {company.legalName}
          </p>
        </div>
      </footer>
    </div>
  );
}
