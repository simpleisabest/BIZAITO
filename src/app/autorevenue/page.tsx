import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { ShareButton } from "@/components/layout/share-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { company } from "@/config/company";

import { LiveBoard } from "./live-board";
import "./autorevenue.css";

/**
 * /autorevenue — 24시간 365일 100% 완전 자동 수익 플랫폼(온라인 부동산) 랜딩.
 *
 * 2026-12-14 대표님 지시(#78193 · #78264 · #78309).
 *  - 《마케팅 설계자》 순서 그대로: 강한 첫 문장 → 왜 블로그가 자산인가(복리 그래프)
 *    → 일반 대행사(빨강) vs 온라인 부동산(파랑) 비교 → 가격(??? 원) → 마지막 신청.
 *  - 구체 금액은 어디에도 쓰지 않는다. 오직 `??? 원`과 "시중 일반 대행사의 1/10 비용"만.
 *  - 개발·기술 용어(AI·크롤러·API·DB·PWA·퍼널 등)는 한 글자도 쓰지 않는다.
 *    사장님이 얻는 결과와 혜택만 쉬운 말로 쓴다.
 *  - 첫 화면 최상단은 대표님이 직접 그려 주신 3D 그림 그대로 올린다(자르지 않는다).
 *  - 라이트 모드 기본, 머리말의 토글(소프트 다크 #1E2433) · 공유 버튼 · 바닥글 사업자 정보 포함.
 *
 * 2026-12-14 추가 지시.
 *  - 제일 아래 영어 SEO 문단은 삭제, 바닥글은 `© BIZAITO · 이용약관 · 개인정보 · 사업자정보 보기 ▾`
 *    1줄로 접어 두었다가 누르면 상호·대표·사업자번호·통신판매업·주소·이메일·전화·수익 미보장 고지가 펼쳐진다.
 *  - 읽기 편하게 전면 개편: 섹션마다 박스 색을 흰색 ↔ 파스텔(파랑·민트·앰버) ↔ 진한 남색으로 교차하고,
 *    모든 글은 가운데 정렬 · 본문 17~20px · 핵심 문장 20~24px · 줄 간격 1.9~2.0,
 *    한 문장이 끝나면 반드시 줄을 바꾼다.
 *  - 클릭해서 나가는 신청 버튼·배너는 화면 맨 마지막 `#apply` 안에만 둔다(위쪽에는 두지 않는다).
 *  - 본문에는 상호(비자이토)를 쓰지 않는다. 상호는 바닥글 법적 고지 1줄에만 남긴다.
 *
 * 법적 안전
 *  - 수익·검색 노출을 보장하지 않는다고 바닥글에 분명히 적는다.
 *  - 그래프·그림은 이해를 돕는 예시라고 밝힌다.
 *  - 비교는 일반적인 대행사 견적 기준이며 업체·범위에 따라 다르다고 적는다.
 */

const APPLY_URL = "https://report.bizaito.com/join/?ref=OWNER";

export const metadata: Metadata = {
  title: "24시간 365일 100% 완전 자동 수익 플랫폼 | 비자이토 온라인 부동산",
  description:
    "직장인 부업·N잡으로 시작하는 온라인 부동산. 블로그 자동화로 24시간 365일 무인 자동 수익을 만듭니다. 시중 대행사 1/10 비용, 조건은 신청 후 안내드립니다.",
  keywords: [
    "돈 벌기",
    "고수익",
    "부업",
    "직장인 투잡",
    "N잡",
    "AI 수익화",
    "블로그 자동화",
    "무인 자동 수익",
    "온라인 부동산",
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
  openGraph: {
    type: "website",
    url: "https://www.bizaito.com/autorevenue",
    siteName: "비자이토",
    title: "24시간 365일 100% 완전 자동 수익 플랫폼 | 온라인 부동산",
    description:
      "직원 없이 24시간 365일 돌아가는 온라인 부동산. 블로그가 내 자산이 되어 매일 손님을 데려옵니다. 시중 대행사 1/10 비용.",
    images: [
      {
        url: "/images/autorevenue-og.jpg",
        width: 1200,
        height: 630,
        alt: "24시간 365일 100% 완전 자동 수익 플랫폼 · 온라인 부동산 · 비자이토",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "24시간 365일 100% 완전 자동 수익 플랫폼 | 온라인 부동산",
    description:
      "직원 없이 24시간 365일 돌아가는 온라인 부동산. 블로그가 내 자산이 되어 매일 손님을 데려옵니다.",
    images: ["/images/autorevenue-og.jpg"],
  },
};

/** 하루 1편씩 올렸을 때 쌓이는 글 수(12개월). */
const cumulativePosts = [30, 60, 91, 121, 152, 182, 213, 243, 274, 304, 335, 365] as const;
/** 글 위에 겹겹이 얹히는 손님 수(같은 달, 눈덩이처럼 늘어나는 모양을 보여 주는 예시 값). */
const visitors = [6, 16, 30, 50, 78, 112, 155, 205, 265, 335, 415, 505] as const;

/** 첫 화면 배지 — 파랑·민트·앰버·보라로 번갈아 색을 준다. */
const heroTags = ["직장인 부업", "N잡", "투잡", "패시브 인컴", "은퇴 준비"] as const;

const whyBlogLines = [
  "블로그는 24시간 열려 있는 내 가게입니다.",
  "한 번 올린 글은 한 달, 1년이 지나도 손님을 데려옵니다.",
  "광고비를 다시 내지 않아도 됩니다.",
] as const;

const whyCards = [
  {
    tone: "blue",
    title: "쌓이는 자산",
    lines: ["글 1편은 하루 지나도 사라지지 않습니다.", "내 땅에 세운 간판입니다."],
  },
  {
    tone: "mint",
    title: "복리로 늘어나는 손님",
    lines: ["글이 늘면 검색에서 발견될 자리도 늘어납니다.", "손님이 한 명씩 겹겹이 쌓입니다."],
  },
  {
    tone: "amber",
    title: "멈추지 않는 일꾼",
    lines: ["잠든 사이에도 일합니다.", "명절에도 계속 일합니다."],
  },
] as const;

const storyLines = [
  "직접 글을 쓰고, 손님을 찾아다니고, 광고비를 태우는 방식은 몸이 있어야만 돌아갑니다.",
  "병원에 가는 날, 명절, 아이가 아픈 날엔 수입도 같이 멈춥니다.",
  "야근하고 돌아와서 또 글을 쓰는 부업·투잡이 버티기 어려운 이유입니다.",
] as const;

const storyPoints = [
  {
    tone: "purple",
    title: "글 쓰는 일에서 손을 뗐습니다",
    lines: ["매일 밤 글을 쓰고, 아침엔 영업 전화를 받던 시간이 있었습니다.", "이제 그 일은 시스템이 대신합니다."],
  },
  {
    tone: "mint",
    title: "광고비를 태우지 않습니다",
    lines: ["돈을 내고 손님을 사오지 않습니다.", "쌓인 글이 검색에서 손님을 데려옵니다."],
  },
  {
    tone: "amber",
    title: "직장을 그만두지 않아도 됩니다",
    lines: ["퇴근 후 10분이면 충분합니다.", "오늘 올라간 글만 확인하시면 됩니다."],
  },
] as const;

const comparisons = [
  {
    label: "비용",
    bad: "매달 수십만~수백만 원, 계속 나갑니다",
    good: "시중 일반 대행사의 1/10 수준, ??? 원",
  },
  {
    label: "글 올리는 양",
    bad: "월 20~30편에서 멈춥니다",
    good: "24시간 365일, 멈추지 않고 쌓입니다",
  },
  {
    label: "언어",
    bad: "한국어 한 가지",
    good: "30개국어로 전 세계 손님에게 보입니다",
  },
  {
    label: "일하는 시간",
    bad: "사람 근무 시간에만",
    good: "밤 11시, 명절에도 무인 가동",
  },
  {
    label: "업종",
    bad: "일부 업종만 받습니다",
    good: "모든 업종·모든 사업에 100% 적용",
  },
  {
    label: "계약이 끝나면",
    bad: "남는 자산이 없습니다",
    good: "내 도메인·내 자산으로 평생 남습니다",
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
    a: "시중 일반 대행사의 1/10 수준입니다. 업종과 규모에 따라 달라서 금액을 먼저 정해 두지 않았고, 정확한 조건은 신청 후에 안내드립니다.",
  },
  {
    q: "언제부터 손님이 오나요?",
    a: "처음 1~3개월은 글을 쌓는 씨앗 구간이라 조용합니다. 6개월 차부터는 하루 20편 이상이 쌓이며 빨라집니다. 다만 검색 순위와 수익은 시장 상황에 따라 달라지므로 보장하지 않습니다.",
  },
  {
    q: "그만두면 사이트는 어떻게 되나요?",
    a: "도메인과 사이트는 처음부터 신청하신 분 이름으로 만들기 때문에, 그만두셔도 그때까지 쌓인 글과 사이트는 그대로 남습니다.",
  },
  {
    q: "해외 손님이나 달러 수익도 가능한가요?",
    a: "30개국어로 보이기 때문에 해외 손님이 들어오고, 해외 제휴·광고 수익도 함께 쌓이는 구조입니다. 다만 환율과 광고 단가에 따라 달라집니다.",
  },
] as const;

const disclaimers = [
  "이 페이지의 그래프와 그림은 이해를 돕기 위한 예시이며, 실제 결과와 다를 수 있습니다.",
  "수익과 검색 노출은 업종·상품·시장 상황에 따라 달라지며, 특정 수익이나 순위를 보장하지 않습니다.",
  "표시된 비용은 업종·규모·조건에 따라 달라지며, 정확한 금액과 조건은 신청 후 안내드립니다.",
  "비교는 일반적인 블로그 대행사 견적을 기준으로 한 것이며, 업체와 작업 범위에 따라 다를 수 있습니다.",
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

/** 긴 문장도 한 줄에 하나씩 — `.` 뒤에서 끊어 줄을 바꾼다. */
function Sentences({ text }: { text: string }) {
  const sentences = text.split(/(?<=\.)\s+/).filter(Boolean);
  return (
    <>
      {sentences.map((sentence) => (
        <span className="block" key={sentence}>
          {sentence}
        </span>
      ))}
    </>
  );
}

/** 강조가 없는 설명 문단 — 문장마다 한 줄. */
function Lines({ lines, className }: { lines: readonly string[]; className?: string }) {
  return (
    <p className={className}>
      {lines.map((line) => (
        <span className="block" key={line}>
          {line}
        </span>
      ))}
    </p>
  );
}

export default function AutorevenuePage() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "비자이토 온라인 부동산",
    serviceType: "24시간 365일 완전 자동 수익 플랫폼",
    description:
      "직원 없이 24시간 365일 돌아가는 온라인 부동산. 블로그가 내 자산이 되어 매일 손님을 데려옵니다.",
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

      {/* ── 1. 첫 화면: 3D 그림 + 실시간 현황판 + 굵은 훅(진한 남색) ── */}
      <section className="ar-sec ar-sec-hero">
        <div className="ar-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt="24시간 365일 100% 완전 자동 수익 플랫폼 · 온라인 부동산"
            className="ar-hero-img"
            decoding="async"
            fetchPriority="high"
            height={1254}
            src="/images/autorevenue-hero.jpg"
            width={1254}
          />

          {/* 그림 바로 아래, 그림과 같은 폭의 실시간 현황판 + 회원 다이얼 */}
          <div className="mt-4">
            <LiveBoard />
          </div>

          <p className="ar-eyebrow mt-9">자동 수익 솔루션 · 온라인 부동산</p>

          <h1 className="ar-h1 ar-h1-hero mt-5 text-[2.25rem] sm:text-[3.2rem]">
            24시간 365일
            <br />
            <span className="ar-h1-hero-accent">100% 완전 자동</span>
            <br />
            수익 플랫폼
          </h1>

          <p className="ar-key mt-7">
            <span className="block text-[#dbe6ff]">직원은 없습니다.</span>
            <span className="block text-[#dbe6ff]">월급도 없습니다.</span>
            <span className="block mt-3">
              그런데 내 가게는 <strong>밤 11시에도</strong>
              <br className="sm:hidden" />
              손님을 받습니다.
            </span>
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {heroTags.map((tag) => (
              <span className="ar-badge ar-badge-hero" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── 2. 왜 블로그가 돈이 되는가 + 복리 그래프 (흰색) ─────────── */}
      <section className="ar-sec ar-sec-white">
        <div className="ar-wrap">
          <p className="ar-eyebrow">왜 블로그가 돈이 되는가</p>
          <h2 className="ar-h1 mt-5 text-[1.75rem] sm:text-[2.35rem]">
            월급은 쓰면 없어지지만,
            <br />
            블로그는 <span className="ar-h1-accent">쌓입니다.</span>
          </h2>

          <Lines className="ar-copy mt-6" lines={whyBlogLines} />

          <div className="mt-9 grid gap-4 sm:grid-cols-3 sm:gap-3">
            {whyCards.map((card) => (
              <div className={`ar-tile ar-tile-${card.tone}`} key={card.title}>
                <p className="ar-tile-title">{card.title}</p>
                <Lines className="ar-tile-body" lines={card.lines} />
              </div>
            ))}
          </div>

          {/* 복리 누적 그래프 */}
          <div className="ar-card mt-6 p-5 text-center sm:p-7">
            <p className="text-[1.1rem] font-extrabold tracking-[-0.025em] text-[var(--ar-ink)]">
              글을 쌓을수록 커지는 자산
            </p>
            <p className="ar-copy mt-2 text-[0.98rem] font-bold">하루 1편씩, 1년이면 365편</p>

            <div className="ar-chart mt-5">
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
              <svg aria-hidden="true" className="ar-curve" preserveAspectRatio="none" viewBox="0 0 100 100">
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

            <div className="ar-legend mt-4 justify-center">
              <span>
                <i className="sw-bar" /> 쌓인 글
              </span>
              <span>
                <i className="sw-line" /> 찾아오는 손님
              </span>
            </div>

            <p className="ar-copy mt-4 text-[1rem]">
              <span className="block">처음 석 달은 조용합니다.</span>
              <span className="block">6개월을 넘기면 손님이 눈덩이처럼 늘어납니다.</span>
            </p>
            <p className="ar-badge ar-badge-blue mt-4">예시 그림</p>
          </div>
        </div>
      </section>

      {/* ── 3. 스토리: 지쳐 있던 분들의 이야기 (연한 파랑) ───────────── */}
      <section className="ar-sec ar-sec-blue">
        <div className="ar-wrap">
          <p className="ar-eyebrow">이런 분들이 멈춥니다</p>
          <h2 className="ar-h1 mt-5 text-[1.75rem] sm:text-[2.35rem]">
            지쳐서 그만두고 싶었던
            <br />
            <span className="ar-h1-accent">바로 그 자리</span>입니다.
          </h2>

          <Lines className="ar-copy mt-6" lines={storyLines} />

          <p className="ar-key mt-7">
            <span className="block">그 일을 시스템에 넘겼습니다.</span>
            <span className="block text-[var(--ar-sub)]">사람은 방향만 정합니다.</span>
            <span className="block text-[var(--ar-sub)]">글은 매일 쌓입니다.</span>
          </p>

          <div className="mt-9 grid gap-4 sm:grid-cols-3 sm:gap-3">
            {storyPoints.map((item) => (
              <div className={`ar-tile ar-tile-${item.tone}`} key={item.title}>
                <p className="ar-tile-title">{item.title}</p>
                <Lines className="ar-tile-body" lines={item.lines} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. 비교: 일반 대행사(빨강) vs 온라인 부동산(파랑) — 진한 남색 ── */}
      <section className="ar-sec ar-sec-dark">
        <div className="ar-wrap">
          <p className="ar-eyebrow">왜 온라인 부동산인가</p>
          <h2 className="ar-h1 mt-5 text-[1.75rem] sm:text-[2.35rem]">
            같은 돈이면,
            <br />
            <span className="ar-h1-accent">남는 것이 달라야</span> 합니다.
          </h2>

          <p className="ar-copy mt-5">
            <span className="block">돈을 쓰고 끝나는 일과,</span>
            <span className="block">자산이 남는 일은 다릅니다.</span>
          </p>

          <div className="ar-cmp-head mt-8">
            <div className="ar-cmp-title ar-cmp-title-bad">
              일반 블로그 대행사
              <span className="mt-1 block text-[0.88rem] font-bold opacity-80">돈만 나가고 끝</span>
            </div>
            <div className="ar-cmp-title ar-cmp-title-good">
              온라인 부동산
              <span className="mt-1 block text-[0.88rem] font-bold opacity-80">내 자산으로 남음</span>
            </div>
          </div>

          <div className="mt-5">
            {comparisons.map((row) => (
              <div className="ar-cmp-row" key={row.label}>
                <p className="ar-cmp-label">{row.label}</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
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
        </div>
      </section>

      {/* ── 5. 가격: 숫자는 물음표로만 (연한 앰버) ─────────────────── */}
      <section className="ar-sec ar-sec-amber">
        <div className="ar-wrap">
          <p className="ar-eyebrow">비용</p>
          <h2 className="ar-h1 mt-5 text-[1.75rem] sm:text-[2.35rem]">
            숫자 하나로
            <br />
            끝냅니다.
          </h2>

          <div className="ar-card mx-auto mt-8 max-w-[32rem] px-5 py-9 sm:px-8">
            <p className="ar-price">??? 원</p>
            <p className="ar-price-note mt-4">시중 일반 대행사의 1/10 비용</p>
            <p className="ar-copy mt-5">
              <span className="block">업종과 규모에 따라 달라서,</span>
              <span className="block">금액을 먼저 정해 두지 않았습니다.</span>
              <span className="block mt-3">
                <strong>자세한 조건은 신청 후에</strong>
              </span>
              <span className="block">정확히 안내드립니다.</span>
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <span className="ar-badge ar-badge-blue">30개국어</span>
              <span className="ar-badge ar-badge-mint">내 도메인</span>
              <span className="ar-badge ar-badge-amber">무인 가동</span>
              <span className="ar-badge ar-badge-purple">모든 업종</span>
            </div>
          </div>

          <p className="ar-copy mt-6 text-[1rem]">
            <span className="block">매달 나가는 광고비와 직원 월급을 생각하면,</span>
            <span className="block">남는 돈이 다릅니다.</span>
          </p>
        </div>
      </section>

      {/* ── 6. 자주 묻는 질문 (흰색) ─────────────────────────────── */}
      <section className="ar-sec ar-sec-white">
        <div className="ar-wrap">
          <p className="ar-eyebrow">자주 묻는 질문</p>
          <h2 className="ar-h1 mt-5 text-[1.75rem] sm:text-[2.35rem]">
            신청 전에 가장 많이
            <br />
            물어보시는 것
          </h2>

          <div className="mt-8 grid gap-3 text-center">
            {faq.map((item) => (
              <details className="ar-card px-5 py-4" key={item.q}>
                <summary className="ar-faq-q flex cursor-pointer list-none flex-nowrap items-center justify-center gap-2 font-extrabold text-[var(--ar-ink)]">
                  <span className="min-w-0">{item.q}</span>
                  <span aria-hidden="true" className="shrink-0 text-[var(--ar-brand)]">
                    +
                  </span>
                </summary>
                <p className="ar-copy mt-3 text-[1.02rem]">
                  <Sentences text={item.a} />
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. 마지막 신청 — 이 화면에서 유일한 클릭 지점 (연한 민트) ── */}
      <section className="ar-sec ar-sec-mint" id="apply">
        <div className="ar-wrap">
          <h2 className="ar-h1 text-[1.8rem] sm:text-[2.4rem]">
            오늘 신청하면,
            <br />
            오늘 <span className="ar-h1-accent">내 땅</span>이 생깁니다.
          </h2>

          <p className="ar-copy mt-5">
            <span className="block">1분이면 끝납니다.</span>
            <span className="block">신청 후 담당자가 조건을 안내드리고,</span>
            <span className="block">그때 결정하셔도 됩니다.</span>
          </p>

          <div className="mx-auto mt-8 max-w-[34rem]">
            <a aria-label="온라인 부동산 신청하러 가기" href={APPLY_URL} rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="24시간 365일 완전 자동 수익 플랫폼 · 온라인 부동산"
                className="ar-banner"
                height={276}
                loading="lazy"
                src="/images/autorevenue-banner-alt.gif"
                width={1866}
              />
            </a>
          </div>

          <div className="mx-auto mt-7 max-w-[32rem]">
            <a className="ar-cta ar-cta-big" href={APPLY_URL} rel="noopener">
              지금 바로 온라인 부동산 신청하기
              <span aria-hidden="true">→</span>
            </a>
            <p className="ar-apply-note mt-4">
              <span className="block">신청서는 1분이면 끝납니다.</span>
              <span className="block">조건은 신청 후에 안내드립니다.</span>
            </p>
          </div>
        </div>
      </section>

      {/* ── 바닥글: 1줄로 접힌 사업자 정보 · 약관 · 고지(누르면 펼쳐짐) ── */}
      <footer className="ar-foot px-4 py-3.5">
        <details className="ar-foot-details mx-auto w-full max-w-[46rem]">
          <summary className="ar-foot-summary flex cursor-pointer list-none flex-wrap items-center justify-center gap-x-1 gap-y-0.5 font-bold">
            <span className="whitespace-nowrap">
              © {company.copyrightYear} {company.serviceName}
            </span>
            <span aria-hidden="true">·</span>
            <Link className="whitespace-nowrap" href="/terms">
              이용약관
            </Link>
            <span aria-hidden="true">·</span>
            <Link className="whitespace-nowrap" href="/privacy">
              개인정보
            </Link>
            <span aria-hidden="true">·</span>
            <span className="ar-foot-toggle whitespace-nowrap">사업자정보 보기</span>
            <span aria-hidden="true" className="ar-foot-caret">
              ▾
            </span>
          </summary>

          <div className="mt-3 text-center">
            <dl className="grid gap-1 sm:grid-cols-2">
              <div className="flex gap-1.5 sm:justify-end">
                <dt className="font-bold">상호</dt>
                <dd>{company.legalName}</dd>
              </div>
              <div className="flex gap-1.5 sm:justify-start">
                <dt className="font-bold">대표</dt>
                <dd>{company.representative}</dd>
              </div>
              <div className="flex gap-1.5 sm:justify-end">
                <dt className="font-bold">사업자등록번호</dt>
                <dd>{company.businessNumber}</dd>
              </div>
              <div className="flex gap-1.5 sm:justify-start">
                <dt className="font-bold">통신판매업 신고</dt>
                <dd>{company.mailOrderNumber}</dd>
              </div>
              <div className="flex gap-1.5 sm:col-span-2 sm:justify-center">
                <dt className="font-bold">주소</dt>
                <dd className="min-w-0">{company.address}</dd>
              </div>
              <div className="flex gap-1.5 sm:justify-end">
                <dt className="font-bold">이메일</dt>
                <dd>
                  <a href={`mailto:${company.email}`}>{company.email}</a>
                </dd>
              </div>
              <div className="flex gap-1.5 sm:justify-start">
                <dt className="font-bold">전화</dt>
                <dd>{company.phone}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 font-bold">
              <Link href="/terms">이용약관</Link>
              <Link href="/privacy">개인정보처리방침</Link>
              <Link href="/contact">문의하기</Link>
            </div>

            <ul className="mt-4 grid gap-1.5">
              {disclaimers.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </details>
      </footer>
    </div>
  );
}
