import Link from "next/link";

import { SelfServeActions } from "@/components/consult/self-serve-actions";
import { HeroEcosystemVisual } from "@/components/home/hero-ecosystem-visual";
import { TrackSelector } from "@/components/home/track-selector";
import { ProductGrid, ProductTeaser } from "@/components/marketplace/product-card";
import { SponsorBanner } from "@/components/sponsor/sponsor-banner";
import { FirstAdRewardBanner } from "@/components/sponsor/first-ad-reward-banner";
import { Card, Container } from "@/components/ui";
import { company } from "@/config/company";
import { BIZAITO_FAQS, BIZAITO_HOWTO, BIZAITO_PLATFORM_TABLE } from "@/config/home-faq";
import { featuredProducts, marketplaceProducts } from "@/config/marketplace";
import { storeCategories } from "@/config/store-categories";
import { trustPrinciple } from "@/config/trust";

const challengeEntries = [
  { label: "센터장", href: "/challenge-preview/center-manager", tone: "bg-[#edf2ff] text-[#315dff]" },
  { label: "강사", href: "/challenge-preview/instructor", tone: "bg-[#f4efff] text-[#7a42e8]" },
  { label: "기자단", href: "/challenge-preview/journalist", tone: "bg-[#fff2e8] text-[#ff7a18]" },
] as const;

const newsEngineCards = [
  {
    title: "AI 뉴스 레이더",
    status: "구축 중",
    description:
      "공식 API·RSS·뉴스룸을 우선 소스로 수집하고, 중복 제거와 팩트체크, 편집 승인을 거쳐 기사로 발행하는 파이프라인입니다.",
    points: ["수집 → 중복 제거 → 팩트체크", "출처·확인일 기록", "편집 승인 후 게시"],
    href: "/news",
    cta: "NEWS 둘러보기",
  },
  {
    title: "검색·AI 인용 유입",
    status: "설계 반영",
    description:
      "SSR·사이트맵·구조화 데이터로 검색(SEO)을, 질문형 콘텐츠 구조로 답변엔진(AEO)과 생성형 AI 인용(GEO)을 겨냥합니다.",
    points: ["SEO: SSR·canonical·sitemap", "AEO: 결론→근거→출처 구조", "GEO: 정의·비교·확인일 제공"],
    href: "/news",
    cta: "콘텐츠 기준 보기",
  },
  {
    title: "좋은 SaaS 소개·비교",
    status: "운영 중",
    description:
      "뉴스를 읽다가 자연스럽게 도구를 비교하고 스토어로 이동합니다. 기사와 SaaS 정보가 같은 분류로 연결됩니다.",
    points: ["분야별 SaaS 비교", "기사 → 도구 → 스토어 연결", "출처와 가격 유형 표시"],
    href: "/store",
    cta: "STORE 보기",
  },
] as const;

const trustPoints = [
  "회원가입·로그인은 Google·이메일로 시작하고, Apple 로그인은 준비 중입니다.",
  "권한과 데이터 접근은 서버 검증과 RLS 정책으로 통제합니다.",
  "결제는 검증된 주문·결제·정산 구조를 갖춘 뒤 단계적으로 연다.",
] as const;


/** 홈 구조화 데이터 — 서비스 · 질문-답 · 단계별 안내 (검색·AI가 그대로 읽는다). */
const homeFaqJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      name: "BIZAITO AI 전문 채널 · 디지털 스토어",
      serviceType: "AI 뉴스·SaaS 소개·비교, 디지털 스토어, 100% 셀프 판매자 입점",
      provider: { "@type": "Organization", name: company.legalName, url: "https://www.bizaito.com" },
      areaServed: { "@type": "Country", name: "대한민국" },
      url: "https://www.bizaito.com/",
    },
    {
      "@type": "FAQPage",
      mainEntity: BIZAITO_FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
    {
      "@type": "HowTo",
      name: BIZAITO_HOWTO.name,
      description: BIZAITO_HOWTO.description,
      step: BIZAITO_HOWTO.steps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.name,
        text: step.text,
      })),
    },
  ],
};

const homeServiceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "BIZAITO AI 전문 채널 · 디지털 스토어",
  serviceType: "AI 뉴스·SaaS 소개·비교, 디지털 스토어, 100% 셀프 판매자 입점",
  provider: { "@type": "Organization", name: "비자이토(BIZAITO)", url: "https://www.bizaito.com" },
  areaServed: { "@type": "Country", name: "대한민국" },
  url: "https://www.bizaito.com/",
};

function Home() {
  const utilityProducts = marketplaceProducts.filter(
    (product) => product.category === "utility" || product.category === "finance",
  );

  return (
    <div className="min-w-0 flex-1 bg-background text-foreground">
      <section className="overflow-hidden bg-surface">
        <Container className="py-14 sm:py-18 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(22rem,0.92fr)] lg:gap-14">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-primary sm:text-sm">
                AI SPECIALTY CHANNEL · SaaS MARKETPLACE
              </p>

              <h1 className="mt-5 text-4xl font-bold leading-[1.16] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                AI 전문 채널에서
                <br />
                <span className="bg-brand-gradient bg-clip-text text-transparent">
                  찾고, 배우고, 사고팝니다.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
                BIZAITO는 전 세계 AI 뉴스와 좋은 SaaS를 소개·비교하는 AI 전문 채널입니다.
                <br className="hidden sm:block" />
                전문가는 SaaS를 등록하고, 회원은 가입 후 구매와 의뢰로 이어갑니다.
              </p>

              <p className="mt-3 text-sm font-semibold text-text-muted">
                {company.groupDescription}
              </p>

              <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <Link
                  className="interactive-button inline-flex min-h-12 w-full items-center justify-center rounded-[var(--radius-button)] border border-primary bg-primary px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-primary-hover sm:w-auto"
                  href="/store"
                >
                  STORE 둘러보기
                </Link>
                <Link
                  className="interactive-button inline-flex min-h-12 w-full items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-6 py-3 text-base font-semibold text-foreground hover:bg-surface-subtle sm:w-auto"
                  href="/seller"
                >
                  100% 셀프 입점하기
                </Link>
              </div>

              <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-text-secondary">
                <span className="font-semibold text-foreground">100% 셀프 자동화</span>
                <Link className="font-semibold text-primary hover:text-primary-hover" href="/signup">
                  무료 회원가입
                </Link>
                <span aria-hidden="true" className="text-border-strong">
                  ·
                </span>
                <Link className="font-semibold text-primary hover:text-primary-hover" href="/faq">
                  자주 묻는 질문 바로 보기
                </Link>
              </p>
            </div>

            <HeroEcosystemVisual />
          </div>
        </Container>
      </section>

      {/* 2026-12-10 대표님 지시 — 비자이토 본진의 주력은 온라인 세일즈맨 365. 홈 첫 화면 아래에 전면 배치. */}
      <section
        aria-labelledby="salesman365-title"
        className="relative overflow-hidden border-t border-white/10 bg-[linear-gradient(120deg,#0c1530_0%,#1b2a6b_48%,#4c1d95_100%)] py-12 text-white sm:py-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-[360px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.18)_0%,rgba(255,255,255,0)_70%)]"
        />
        <Container className="relative">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11.5px] font-black tracking-[0.16em] text-white/85">
                <span aria-hidden="true" className="size-2 rounded-full bg-[linear-gradient(120deg,#ff7a18_0%,#db2777_100%)]" />
                FLAGSHIP · ONLINE SALESMAN 365
              </p>
              <h2
                className="mt-3 text-[1.7rem] font-black leading-[1.22] tracking-tight sm:text-[2.2rem]"
                id="salesman365-title"
              >
                아무것도 안 하셔도 됩니다.
                <br />
                <span className="bg-[linear-gradient(120deg,#ffd08a_0%,#ff9ad5_60%,#9ec1ff_100%)] bg-clip-text text-transparent">
                  Gmail 하나만 준비하세요.
                </span>
              </h2>
              <p className="mt-3 max-w-[38rem] text-[14.5px] leading-7 text-white/75">
                전 세계 언어 지원 · 엔진 탑재로 전 세계에 사업을 홍보하는 자동 블로그·도구 시스템을 통째로 구축해 드립니다.
                매일 새 글이 올라가고, 구글·네이버 검색과 AI가 잘 찾고 추천하기 좋은 구조로 만듭니다.
              </p>
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  className="interactive-button inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-white px-6 py-3 text-[15px] font-black text-[#123a8c] shadow-lg hover:bg-[#eef3ff]"
                  href="/salesman365"
                >
                  1분 신청서 쓰기
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  className="interactive-button inline-flex min-h-12 items-center justify-center rounded-2xl border border-white/30 bg-white/5 px-6 py-3 text-[15px] font-bold text-white hover:bg-white/10"
                  href="/salesman365#proof"
                >
                  지금 돌아가는 16곳 보기
                </Link>
              </div>
            </div>

            <ul className="grid grid-cols-2 gap-2.5">
              {[
                { value: "전 세계", unit: "언어 지원", note: "자동 번역·각 언어 주소" },
                { value: "365", unit: "일", note: "매일 자동 발행" },
                { value: "20", unit: "종", note: "CPC TOP 무인 플랫폼" },
                { value: "16", unit: "곳", note: "지금 라이브 운영" },
              ].map((stat) => (
                <li
                  className="rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur"
                  key={stat.value}
                >
                  <p className="text-[24px] font-black leading-8 tracking-tight">
                    {stat.value}
                    <span className="ml-1 text-[12.5px] font-bold text-white/75">{stat.unit}</span>
                  </p>
                  <p className="mt-1 text-[11.5px] leading-4 text-white/60">{stat.note}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <SponsorBanner slotId="home-hero" />

      <FirstAdRewardBanner />

      <TrackSelector />

      <section aria-labelledby="quick-start-title" className="border-t border-border bg-surface py-12 sm:py-14">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">START IN ONE CLICK</p>
              <h2 id="quick-start-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                오늘 바로 시작하는 세 가지
              </h2>
              <p className="mt-2 text-sm leading-6 text-text-secondary sm:text-base">
                무료로 쇼핑몰을 열어보고, 전자책을 만들고, 제휴로 소개하며 수익 구조를 확인합니다.
              </p>
            </div>
          </div>

          <div className="mt-6 grid min-w-0 gap-3 lg:grid-cols-3">
            <Link
              className="interactive-card flex min-w-0 flex-col rounded-[var(--radius-card)] border border-[#bae6fd] bg-[linear-gradient(160deg,#f0f9ff_0%,#ffffff_70%)] p-5"
              href="/cloudtem/trial"
            >
              <span className="w-fit rounded-full bg-[#0284c7] px-2.5 py-1 text-[11px] font-bold text-white">
                0원 체험
              </span>
              <span className="mt-3 text-lg font-bold leading-snug text-foreground">
                직원 월급 0원!
                <br />
                AI 쇼핑몰 먼저 써보기
              </span>
              <span className="mt-2 flex-1 text-sm leading-6 text-text-secondary">
                잠든 사이 상품등록·홍보까지 AI가 처리하는 클라우드템을 무료로 체험합니다.
              </span>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#0369a1]">
                무료 체험 보기 <span aria-hidden="true">→</span>
              </span>
            </Link>

            <Link
              className="interactive-card flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-[linear-gradient(160deg,#f5f3ff_0%,#ffffff_70%)] p-5"
              href="/studio/ebook"
            >
              <span className="w-fit rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-white">
                STUDIO
              </span>
              <span className="mt-3 text-lg font-bold leading-snug text-foreground">
                전자책 ‘딸깍’
                <br />
                기획부터 출판·홍보까지
              </span>
              <span className="mt-2 flex-1 text-sm leading-6 text-text-secondary">
                4단계로 원고 초안, PDF, 출판 페이지, 릴스 대본, 크몽 등록 패키지까지 만듭니다.
              </span>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-secondary">
                전자책 만들기 <span aria-hidden="true">→</span>
              </span>
            </Link>

            <Link
              className="interactive-card flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-[linear-gradient(160deg,#ecfdf5_0%,#ffffff_70%)] p-5"
              href="/affiliate"
            >
              <span className="w-fit rounded-full bg-[#047857] px-2.5 py-1 text-[11px] font-bold text-white">
                AFFILIATE
              </span>
              <span className="mt-3 text-lg font-bold leading-snug text-foreground">
                소개하고
                <br />
                수수료로 받기
              </span>
              <span className="mt-2 flex-1 text-sm leading-6 text-text-secondary">
                상품별 제휴 링크와 홍보 키트를 만들고, 단층 제휴 정산 구조를 확인합니다.
              </span>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#047857]">
                제휴 마켓 보기 <span aria-hidden="true">→</span>
              </span>
            </Link>
          </div>
        </Container>
      </section>

      <section aria-labelledby="store-title" className="border-t border-border bg-surface py-14 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">BIZAITO STORE</p>
              <h2 id="store-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                무료부터 유료까지, 디지털 스토어
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary sm:text-base">
                전자책·AI 에이전트·SaaS·PWA·강의를 카테고리와 검색으로 찾습니다. 무료 상품은 바로
                체험하고, 유료 상품은 결제 확인 후 바로 받습니다.
              </p>
            </div>
            <Link
              className="interactive-button inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-subtle"
              href="/store"
            >
              전체 스토어 보기
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <ul className="mt-6 flex flex-wrap gap-2">
            {storeCategories.map((category) => (
              <li key={category.id}>
                <Link
                  className="interactive-button inline-flex min-h-9 items-center rounded-full border border-border bg-surface-subtle px-3.5 py-1.5 text-xs font-semibold text-text-secondary hover:border-primary/30 hover:text-primary"
                  href={`/store?category=${category.id}`}
                >
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <ProductGrid products={featuredProducts} />
          </div>

          <div className="mt-6 grid gap-4 rounded-[var(--radius-card)] border border-border bg-surface-subtle p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6">
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground">전문가·셀러라면</p>
              <p className="mt-1 text-sm leading-6 text-text-secondary">
                SaaS 정보만 직접 입력하면 AI가 신상품 소개 글까지 자동으로 만들고, 판매·정산·1:1 문의가 한 흐름으로 이어집니다. 신청·대기 없이 지금 바로 등록됩니다.
              </p>
            </div>
            <Link
              className="interactive-button inline-flex min-h-11 items-center justify-center rounded-[var(--radius-button)] border border-[#f97316] bg-[#f97316] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-95"
              href="/seller"
            >
              입점 안내 보기
            </Link>
          </div>
        </Container>
      </section>

      <section aria-labelledby="news-title" className="border-t border-border bg-background py-14 sm:py-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#0369a1]">NEWS ENGINE</p>
            <h2 id="news-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              AI 뉴스 레이더에서 검색 유입까지
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
              레이더가 수집한 AI 뉴스를 블로그·뉴스로 생산하고, 검색(SEO)·AI 인용(GEO)·답변엔진(AEO)
              구조로 유입을 만듭니다. 기사는 좋은 SaaS를 소개·비교하는 입구가 됩니다.
            </p>
          </div>

          <div className="mt-6 grid min-w-0 gap-4 lg:grid-cols-3">
            {newsEngineCards.map((card) => (
              <Card className="flex h-full min-w-0 flex-col" hoverable key={card.title}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-foreground">{card.title}</h3>
                  <span className="shrink-0 rounded-full bg-surface-subtle px-2.5 py-1 text-[11px] font-bold text-text-secondary">
                    {card.status}
                  </span>
                </div>
                <p className="mt-3 flex-1 text-sm leading-6 text-text-secondary">{card.description}</p>
                <ul className="mt-4 space-y-1.5">
                  {card.points.map((point) => (
                    <li className="flex gap-2 text-xs font-semibold text-foreground" key={point}>
                      <span aria-hidden="true" className="text-primary">
                        ·
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
                <Link
                  className="mt-5 inline-flex min-h-10 items-center gap-2 border-t border-border pt-4 text-sm font-semibold text-primary hover:text-primary-hover"
                  href={card.href}
                >
                  {card.cta}
                  <span aria-hidden="true">→</span>
                </Link>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="academy-title" className="border-t border-border bg-surface py-14 sm:py-16">
        <Container>
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-secondary">BIZAITO ACADEMY</p>
              <h2 id="academy-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                클라우드템과 AI 바이브 코딩으로 배웁니다
              </h2>
              <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
                커머스 자동화 솔루션 클라우드템의 실제 운영 방식과, AI 바이브 코딩으로 웹·앱을
                만드는 실전 과정을 중심으로 교육을 구성합니다. 교육 후에는 PRO로 이어져 제작과
                판매까지 이어갈 수 있습니다.
              </p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link
                  className="interactive-button inline-flex min-h-11 items-center justify-center rounded-[var(--radius-button)] border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
                  href="/academy"
                >
                  ACADEMY 보기
                </Link>
                <a
                  className="interactive-button inline-flex min-h-11 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                  href="https://primecodinglab.com"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  프라임코딩랩 교육 보기
                  <span aria-hidden="true" className="ml-1">
                    ↗
                  </span>
                </a>
              </div>
            </div>

            <div className="grid min-w-0 gap-3">
              {[
                {
                  name: "클라우드템",
                  line: "상품 수집 → 쇼핑몰 등록 → 영상·SNS 홍보까지 AI 브라우저 자동화",
                  tag: "커머스 자동화",
                },
                {
                  name: "AI 바이브 코딩",
                  line: "기획 → 화면 → 배포까지 AI와 함께 만드는 실전 제작 과정",
                  tag: "제작 교육",
                },
              ].map((item) => (
                <div
                  className="flex min-w-0 items-start gap-3 rounded-xl border border-border bg-surface-subtle p-4"
                  key={item.name}
                >
                  <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-primary shadow-sm">
                    {item.tag}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-foreground">{item.name}</span>
                    <span className="mt-1 block text-sm leading-6 text-text-secondary">{item.line}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="match-title" className="border-t border-border bg-background py-14 sm:py-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#7c3aed]">PRO · PROJECTS</p>
            <h2 id="match-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              전문가로 활동하고, 의뢰를 받습니다
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
              PRO는 전문가 프로필과 검증, PROJECTS는 의뢰와 매칭을 맡습니다. 등록한 전문가는
              STORE에서 자신의 SaaS를 판매하는 셀러가 될 수 있습니다.
            </p>
          </div>

          <div className="mt-6 grid min-w-0 gap-4 sm:grid-cols-2">
            <Card className="flex h-full min-w-0 flex-col">
              <h3 className="text-lg font-bold text-foreground">PRO — 전문가</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">
                AI 바이브 코딩, 웹·앱 제작, 마케팅·SEO, 자동화 구축 분야의 전문가를 등록받습니다.
                관리자 검증을 거친 프로필만 공개하는 구조입니다.
              </p>
              <Link
                className="mt-5 inline-flex min-h-10 items-center gap-2 border-t border-border pt-4 text-sm font-semibold text-primary hover:text-primary-hover"
                href="/pro"
              >
                전문가 등록 안내
                <span aria-hidden="true">→</span>
              </Link>
            </Card>
            <Card className="flex h-full min-w-0 flex-col">
              <h3 className="text-lg font-bold text-foreground">PROJECTS — 의뢰</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">
                만들고 싶은 서비스나 필요한 마케팅을 정리해 의뢰하면, 조건에 맞는 전문가와
                연결합니다. 의뢰 준비 순서는 FAQ에서 확인합니다.
              </p>
              <Link
                className="mt-5 inline-flex min-h-10 items-center gap-2 border-t border-border pt-4 text-sm font-semibold text-primary hover:text-primary-hover"
                href="/projects"
              >
                의뢰 방법 보기
                <span aria-hidden="true">→</span>
              </Link>
            </Card>
          </div>
        </Container>
      </section>

      <section aria-labelledby="tools-title" className="border-t border-border bg-surface py-14 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-primary">BIZAITO TOOLS</p>
              <h2 id="tools-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                바로 써보는 무료 도구
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary sm:text-base">
                설치 없이 브라우저에서 쓰는 무료 도구와 데이터 서비스입니다. 모든 도구는 공식
                URL과 가격 유형, 제공 기업을 함께 표시합니다.
              </p>
            </div>
            <Link
              className="interactive-button inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-subtle"
              href="/tools"
            >
              도구 디렉터리
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {utilityProducts.map((product) => (
              <ProductTeaser key={product.slug} product={product} />
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="trust-title" className="border-t border-border bg-background py-12 sm:py-14">
        <Container>
          <div className="rounded-[var(--radius-card)] border border-border bg-surface p-6 sm:p-8">
            <div className="rounded-[var(--radius-xl)] border border-success/25 bg-success-soft p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success px-3 py-1 text-xs font-black tracking-[0.02em] text-white">
                  <span aria-hidden="true">✓</span>
                  {trustPrinciple.badge}
                </span>
                <span className="text-[11px] font-bold tracking-[0.16em] text-success">{trustPrinciple.eyebrow}</span>
              </div>
              <p className="mt-3 text-lg font-bold leading-7 text-foreground sm:text-xl">
                {trustPrinciple.headline} — {trustPrinciple.statement}
              </p>
              <p className="mt-2 text-xs leading-5 text-text-secondary">{trustPrinciple.english}</p>
              <ul className="mt-3 grid gap-1.5">
                {trustPrinciple.points.map((point) => (
                  <li className="flex gap-1.5 text-xs leading-5 text-text-secondary" key={point}>
                    <span aria-hidden="true" className="mt-1.5 size-1 shrink-0 rounded-full bg-success" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-[0.18em] text-primary">TRUST & SECURITY</p>
                <h2 id="trust-title" className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                  가입·권한·결제는 단계적으로 검증합니다
                </h2>
                <ul className="mt-4 space-y-2">
                  {trustPoints.map((point) => (
                    <li className="flex gap-2 text-sm leading-6 text-text-secondary" key={point}>
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
              <SelfServeActions />
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="challenge-title" className="border-t border-border bg-surface py-12 sm:py-14">
        <Container>
          <div className="max-w-2xl">
            <h2 id="challenge-title" className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
              지금 도전하세요
            </h2>
            <p className="mt-3 text-center text-sm leading-6 text-text-secondary">
              BIZAITO와 함께 센터를 열거나 강의하고, 기자단으로 뉴스를 만듭니다.
            </p>
          </div>
          <div className="mx-auto mt-7 grid max-w-4xl gap-3 sm:grid-cols-3">
            {challengeEntries.map((entry) => (
              <Link
                key={entry.label}
                href={entry.href}
                className="group flex min-h-24 items-center justify-center rounded-2xl border border-border bg-surface p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <span className={`grid size-10 place-items-center rounded-xl text-sm font-black ${entry.tone}`} aria-hidden="true">
                  {entry.label.slice(0, 1)}
                </span>
                <span className="ml-3 text-base font-bold text-foreground">{entry.label}</span>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      {/* 2026-12-23 — 자주 묻는 질문 + 한눈에 보는 안내 표 (질문-답 문단 · 비교표 · FAQPage/HowTo 구조화 데이터) */}
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />
      <section aria-labelledby="home-faq-title" className="border-t border-border bg-background py-12 sm:py-14">
        <Container>
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.18em] text-primary">FAQ</p>
            <h2 id="home-faq-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              자주 묻는 질문
            </h2>
          </div>

          <div className="mt-6 grid min-w-0 gap-3">
            {BIZAITO_FAQS.map((item) => (
              <div className="rounded-2xl border border-border bg-surface p-5" key={item.q}>
                <h3 className="text-lg font-bold leading-snug text-foreground">{item.q}</h3>
                <p className="mt-2 text-sm leading-7 text-text-secondary sm:text-[15px]">{item.a}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr>
                  <th className="border-b border-border-strong px-3 py-2.5 text-xs font-bold tracking-[0.08em] text-text-muted" scope="col">
                    구분
                  </th>
                  <th className="border-b border-border-strong px-3 py-2.5 text-xs font-bold tracking-[0.08em] text-text-muted" scope="col">
                    무엇을 하나요
                  </th>
                </tr>
              </thead>
              <tbody>
                {BIZAITO_PLATFORM_TABLE.map((row) => (
                  <tr key={row.area}>
                    <th className="whitespace-nowrap border-b border-border px-3 py-3 font-bold text-foreground" scope="row">
                      <Link className="text-primary hover:text-primary-hover" href={row.href}>
                        {row.area}
                      </Link>
                    </th>
                    <td className="border-b border-border px-3 py-3 text-text-secondary">{row.what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeServiceJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />
    </div>
  );
}

export default Home;
