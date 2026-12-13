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
 *    → 일반 대행사(빨강) vs 비자이토(파랑) 비교 → 가격(??? 원) → 배너 → 마지막 신청 버튼.
 *  - 구체 금액은 어디에도 쓰지 않는다. 오직 `??? 원`과 "시중 일반 대행사의 1/10 비용"만.
 *  - 개발·기술 용어(AI·크롤러·API·DB·PWA·퍼널 등)는 한 글자도 쓰지 않는다.
 *    사장님이 얻는 결과와 혜택만 쉬운 말로 쓴다.
 *  - 첫 화면 최상단은 대표님이 직접 그려 주신 3D 그림 그대로 올린다(자르지 않는다).
 *  - 라이트 모드 기본, 머리말의 토글(소프트 다크 #1E2433) · 공유 버튼 · 바닥글 사업자 정보 포함.
 *  - 2026-12-14 추가 지시: 제일 아래 영어 SEO 문단은 삭제하고, 바닥글은
 *    `© BIZAITO · 이용약관 · 개인정보 · 사업자정보 보기 ▾` 1줄로 접어 두었다가
 *    누르면 상호·대표·사업자번호·통신판매업·주소·이메일·전화·수익 미보장 고지가 펼쳐진다.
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

      {/* ── 첫 화면: 3D 그림 → 후킹 문장 → 신청 버튼 ───────────────── */}
      <section className="px-4 pb-10 pt-4 sm:pt-6">
        <div className="mx-auto w-full max-w-[46rem]">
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

          {/* 배너 바로 아래, 배너와 같은 폭의 실시간 현황판 + 회원 다이얼 */}
          <div className="mt-3">
            <LiveBoard />
          </div>

          <div className="mt-7 text-center">
            <p className="ar-eyebrow">자동 수익 솔루션 · 온라인 부동산</p>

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

            <div className="mt-7">
              <a className="ar-cta" href={APPLY_URL} rel="noopener">
                지금 바로 온라인 부동산 신청하기
                <span aria-hidden="true">→</span>
              </a>
              <p className="mt-2.5 text-[0.8rem] font-semibold text-[var(--ar-muted)]">
                신청서는 1분이면 끝납니다 · 조건은 신청 후에 안내드립니다
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 왜 블로그가 돈이 되는가 + 복리 그래프 ──────────────────── */}
      <section className="ar-wash px-4 py-12 sm:py-16">
        <div className="mx-auto w-full max-w-[46rem]">
          <p className="ar-eyebrow">왜 블로그가 돈이 되는가</p>
          <h2 className="ar-h1 mt-4 text-[1.7rem] sm:text-[2.35rem]">
            월급은 쓰면 없어지지만,
            <br />
            블로그는 <span className="ar-h1-accent">쌓입니다.</span>
          </h2>
          <p className="ar-lead mt-4 text-[1rem] font-medium leading-[1.75] sm:text-[1.08rem]">
            블로그는 24시간 열려 있는 <strong className="font-bold text-[var(--ar-ink)]">내 가게</strong>입니다.
            한 번 올린 글은 한 달, 1년이 지나도 손님을 데려옵니다. 광고비를 다시 내지 않아도 됩니다.
          </p>

          <div className="mt-7 grid gap-2.5 sm:grid-cols-3">
            {[
              { title: "쌓이는 자산", body: "글 1편은 하루 지나도 사라지지 않습니다. 내 땅에 세운 간판입니다." },
              { title: "복리로 늘어나는 손님", body: "글이 늘면 검색에서 발견될 자리도 함께 늘어납니다." },
              { title: "멈추지 않는 일꾼", body: "잠든 사이에도, 명절에도 계속 일합니다." },
            ].map((item) => (
              <div className="ar-card p-4" key={item.title}>
                <p className="text-[0.98rem] font-extrabold tracking-[-0.02em] text-[var(--ar-ink)]">{item.title}</p>
                <p className="ar-lead mt-1.5 text-[0.86rem] font-medium leading-[1.65]">{item.body}</p>
              </div>
            ))}
          </div>

          {/* 복리 누적 그래프 */}
          <div className="ar-card mt-5 p-4 sm:p-6">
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

      {/* ── 스토리: 지쳐 있던 분들의 이야기 ───────────────────────── */}
      <section className="px-4 py-12 sm:py-16">
        <div className="mx-auto w-full max-w-[46rem]">
          <p className="ar-eyebrow">이런 분들이 멈춥니다</p>
          <h2 className="ar-h1 mt-4 text-[1.7rem] sm:text-[2.35rem]">
            지쳐서 그만두고 싶었던
            <br />
            <span className="ar-h1-accent">바로 그 자리</span>입니다.
          </h2>
          <p className="ar-lead mt-4 text-[1rem] font-medium leading-[1.8] sm:text-[1.08rem]">
            직접 글을 쓰고, 손님을 찾아다니고, 광고비를 태우는 방식은 몸이 있어야만 돌아갑니다.
            병원에 가는 날, 명절, 아이가 아픈 날엔 수입도 같이 멈춥니다. 야근하고 돌아와서
            또 글을 쓰는 부업·투잡이 버티기 어려운 이유입니다.
            <br />
            <br />
            비자이토는 그 일을 시스템에 넘겼습니다. 사람은 방향만 정하고, 글은 매일 쌓입니다.
          </p>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
            {storyPoints.map((item) => (
              <div className="ar-wash ar-card p-4" key={item.title}>
                <p className="text-[0.96rem] font-extrabold tracking-[-0.02em] text-[var(--ar-ink)]">{item.title}</p>
                <p className="ar-lead mt-1.5 text-[0.85rem] font-medium leading-[1.65]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 비교: 일반 대행사(빨강) vs 비자이토(파랑) ──────────────── */}
      <section className="px-4 py-12 sm:py-16">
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
              비자이토 온라인 부동산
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
        </div>
      </section>

      {/* ── 가격: 숫자는 물음표로만 ───────────────────────────────── */}
      <section className="ar-wash px-4 py-12 sm:py-16">
        <div className="mx-auto w-full max-w-[46rem] text-center">
          <p className="ar-eyebrow">비용</p>
          <h2 className="ar-h1 mt-4 text-[1.7rem] sm:text-[2.35rem]">
            숫자 하나로
            <br />
            끝냅니다.
          </h2>

          <div className="ar-card mx-auto mt-6 max-w-[32rem] px-5 py-8">
            <p className="ar-price">??? 원</p>
            <p className="ar-price-note mt-3">시중 일반 대행사의 1/10 비용</p>
            <p className="ar-lead mx-auto mt-4 max-w-[24rem] text-[0.92rem] font-medium leading-[1.7]">
              업종과 규모에 따라 달라서, 금액을 먼저 정해 두지 않았습니다.
              <strong className="font-bold text-[var(--ar-ink)]">자세한 조건은 신청 후에</strong> 정확히
              안내드립니다.
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {["30개국어", "내 도메인", "무인 가동", "모든 업종"].map((chip) => (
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
      <section className="px-4 py-10 sm:py-12">
        <div className="mx-auto w-full max-w-[46rem]">
          <a aria-label="온라인 부동산 신청하러 가기" href={APPLY_URL} rel="noopener">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="24시간 365일 100% 완전 자동 수익 플랫폼 · 지금 신청하기"
              className="ar-banner"
              height={276}
              loading="lazy"
              src="/images/autorevenue-banner.gif"
              width={1866}
            />
          </a>
        </div>
      </section>

      {/* ── 자주 묻는 질문 ────────────────────────────────────────── */}
      <section className="ar-wash px-4 py-12 sm:py-16">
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
                <p className="ar-lead mt-2 text-[0.88rem] font-medium leading-[1.75]">{item.a}</p>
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

            <div className="mt-6">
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

            <div className="mx-auto mt-6 max-w-[30rem]">
              <a className="ar-cta ar-cta-big" href={APPLY_URL} rel="noopener">
                지금 바로 온라인 부동산 신청하기
                <span aria-hidden="true">→</span>
              </a>
              <p className="mt-3 text-[0.82rem] font-semibold text-[var(--ar-muted)]">
                1분이면 끝납니다. 신청 후 담당자가 조건을 안내드리고, 그때 결정하셔도 됩니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 바닥글: 1줄로 접힌 사업자 정보 · 약관 · 고지(누르면 펼쳐짐) ── */}
      <footer className="ar-foot px-4 py-3.5">
        <details className="ar-foot-details mx-auto w-full max-w-[46rem]">
          <summary className="ar-foot-summary flex cursor-pointer list-none flex-wrap items-center gap-x-1.5 gap-y-0.5 font-bold">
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

          <div className="mt-3">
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
                  <a href={`mailto:${company.email}`}>{company.email}</a>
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
          </div>
        </details>
      </footer>
    </div>
  );
}
