import type { Metadata } from "next";
import Link from "next/link";

import { SelfServeActions } from "@/components/consult/self-serve-actions";
import { ProductGrid } from "@/components/marketplace/product-card";
import { SponsorBanner } from "@/components/sponsor/sponsor-banner";
import { Container } from "@/components/ui";
import { affiliatePolicy, formatRate } from "@/config/affiliate";
import {
  findProduct,
  isMarketplaceCategory,
  marketplaceCategories,
  marketplaceProducts,
  productCountByCategory,
  productsByCategory,
  type MarketplaceCategoryId,
} from "@/config/marketplace";

const pageDescription =
  "전문가가 SaaS를 쉽게 등록하고 AI가 상세페이지를 자동 생성해 판매하는 BIZAITO SaaS 마켓. 운영 중인 대표 솔루션을 지금 둘러보세요.";

export const metadata: Metadata = {
  alternates: { canonical: "/market" },
  title: "SaaS 마켓",
  description: pageDescription,
  openGraph: { description: pageDescription, title: "BIZAITO MARKET" },
};

type MarketPageProps = {
  searchParams: Promise<{
    category?: string | string[];
    product?: string | string[];
    ref?: string | string[];
  }>;
};

const sellerFlow = [
  {
    step: "01",
    title: "SaaS 등록",
    description: "이름·소개·공식 URL·가격 유형만 입력합니다. 페이지를 직접 만들 필요가 없습니다.",
  },
  {
    step: "02",
    title: "AI 상세페이지 초안",
    description: "AI가 입력한 정보를 바탕으로 상세페이지 구성과 문구 초안을 만듭니다.",
  },
  {
    step: "03",
    title: "검토·공개",
    description: "셀러가 초안을 확인·수정하고, 심사를 거쳐 MARKET에 공개합니다.",
  },
  {
    step: "04",
    title: "판매·정산",
    description: "회원 결제와 이용 권한, 판매 내역과 정산을 한 흐름으로 관리합니다.",
  },
] as const;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function categoryHref(category?: MarketplaceCategoryId) {
  return category ? `/market?category=${category}` : "/market";
}

export default async function MarketPage({ searchParams }: MarketPageProps) {
  const params = await searchParams;
  const categoryValue = firstValue(params.category);
  const activeCategory: MarketplaceCategoryId | undefined = isMarketplaceCategory(categoryValue)
    ? categoryValue
    : undefined;
  const requestedProduct = findProduct(firstValue(params.product));
  const partnerCode = firstValue(params.ref).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  const products = productsByCategory(activeCategory);
  const liveCount = marketplaceProducts.filter((product) => product.status === "live").length;
  const preparingCount = marketplaceProducts.length - liveCount;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "BIZAITO MARKET",
    description: pageDescription,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: product.name,
        url: product.url,
      })),
    },
  };

  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#fff7ed_0%,#ffffff_34%)] pb-16 sm:pb-20">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-start">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">BIZAITO MARKET</p>
              <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                SaaS를 등록하고,
                <br />
                AI가 만든 상세페이지로 판매합니다
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
                전문가가 쉽고 빠르게(Simple is the best) SaaS를 올리면 AI가 상세페이지 초안을
                만들고, 회원은 가입 후 탐색·구매로 이어집니다. 결제와 정산은 검증을 거쳐
                단계적으로 엽니다.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-success/20 bg-success-soft px-3 py-1 text-xs font-bold text-success">
                  운영 중 {liveCount}개
                </span>
                <span className="rounded-full border border-warning/20 bg-warning-soft px-3 py-1 text-xs font-bold text-warning">
                  준비 중 {preparingCount}개
                </span>
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-bold text-text-secondary">
                  입점 사전 신청 받는 중
                </span>
              </div>

              <div className="mt-7 flex flex-col gap-2 sm:flex-row">
                <Link
                  className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-[#f97316] bg-[#f97316] px-6 py-3 text-sm font-semibold text-white hover:brightness-95"
                  href="/seller"
                >
                  SaaS 입점 사전 신청
                </Link>
                <Link
                  className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                  href="/faq"
                >
                  자주 묻는 질문
                </Link>
              </div>
            </div>

            <aside className="rounded-[var(--radius-card)] border border-warning/25 bg-warning-soft/70 p-5 text-sm leading-6 text-warning">
              <p className="text-xs font-bold tracking-[0.14em]">결제·구매 준비 중</p>
              <p className="mt-2">
                MARKET 안에서의 결제·주문·정산은 아직 열지 않았습니다. 지금은 각 솔루션의 공식
                사이트에서 직접 이용하고, 도입 방법과 조건은 FAQ에서 확인합니다.
              </p>
              <p className="mt-3 text-warning/90">
                가격·후기·평점처럼 확인되지 않은 정보는 표시하지 않습니다.
              </p>
            </aside>
          </div>
        </Container>
      </section>

      <SponsorBanner slotId="market-top" />

      {partnerCode || requestedProduct ? (
        <section aria-label="제휴 링크 안내" className="mt-8">
          <Container>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[var(--radius-card)] border border-secondary/25 bg-secondary-soft px-4 py-3 text-sm">
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-secondary">
                제휴 링크로 접속
              </span>
              {requestedProduct ? (
                <span className="font-bold text-foreground">{requestedProduct.name}</span>
              ) : null}
              {partnerCode ? <span className="text-text-secondary">파트너 코드 {partnerCode}</span> : null}
              <span className="text-xs text-text-muted">
                이 링크로 구매가 일어나면 제휴 파트너에게 수수료가 정산됩니다.
              </span>
            </div>
          </Container>
        </section>
      ) : null}

      <section aria-labelledby="catalog-title" className="mt-12 sm:mt-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h2 id="catalog-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
                스토어 카탈로그
              </h2>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                BIZAITO가 직접 운영·제작한 대표 솔루션입니다. 외부 SaaS는 입점 심사를 거쳐
                순차적으로 공개합니다.
              </p>
            </div>
            <p className="text-sm font-semibold text-text-muted">{products.length}개 솔루션</p>
          </div>

          <nav aria-label="MARKET 카테고리" className="mt-6 flex gap-2 overflow-x-auto pb-1">
            <Link
              className={`interactive-button inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm font-semibold ${
                activeCategory === undefined
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-surface text-text-secondary hover:border-primary/30 hover:text-primary"
              }`}
              href={categoryHref()}
            >
              전체 {marketplaceProducts.length}
            </Link>
            {marketplaceCategories.map((category) => {
              const isActive = activeCategory === category.id;
              return (
                <Link
                  className={`interactive-button inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm font-semibold ${
                    isActive
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-surface text-text-secondary hover:border-primary/30 hover:text-primary"
                  }`}
                  href={categoryHref(category.id)}
                  key={category.id}
                  title={category.description}
                >
                  {category.label} {productCountByCategory(category.id)}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6">
            {products.length > 0 ? (
              <ProductGrid products={products} />
            ) : (
              <div className="rounded-[var(--radius-card)] border border-border bg-surface p-8 text-center">
                <p className="text-base font-bold text-foreground">아직 등록된 솔루션이 없습니다.</p>
                <p className="mt-2 text-sm text-text-secondary">
                  이 분야 첫 입점 SaaS를 기다리고 있습니다.
                </p>
                <Link
                  className="interactive-button mt-5 inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-white"
                  href="/seller"
                >
                  입점 사전 신청
                </Link>
              </div>
            )}
          </div>
        </Container>
      </section>

      <section aria-labelledby="seller-flow-title" className="mt-14 border-t border-border bg-surface py-14 sm:mt-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">FOR SELLERS</p>
              <h2 id="seller-flow-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                등록에서 정산까지 네 단계
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
                페이지를 직접 만들 필요 없이, 가진 SaaS 정보만 정리하면 됩니다.
              </p>
            </div>
            <Link
              className="interactive-button inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-subtle"
              href="/seller"
            >
              입점 안내 전체 보기
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <ol className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {sellerFlow.map((item) => (
              <li className="min-w-0 rounded-[var(--radius-card)] border border-border bg-background p-5" key={item.step}>
                <p className="text-xs font-black tracking-[0.14em] text-[#c2410c]">{item.step}</p>
                <p className="mt-2 text-base font-bold text-foreground">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{item.description}</p>
              </li>
            ))}
          </ol>

          <p className="mt-5 rounded-xl border border-border bg-surface-subtle px-4 py-3 text-sm leading-6 text-text-secondary">
            AI 상세페이지 생성, MARKET 내 결제, 판매 정산은 현재 구축 중입니다. 입점 접수와
            기능 공개는 이 안내 페이지와 FAQ에서 순서대로 알려드립니다.
          </p>
        </Container>
      </section>

      <section aria-labelledby="fee-title" className="border-t border-border bg-surface py-14 sm:py-16">
        <Container>
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">SELLER TERMS</p>
              <h2 id="fee-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                판매 수수료는 정률 {formatRate(affiliatePolicy.platformFeeRate)}입니다
              </h2>
              <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
                플랫폼 수수료 {formatRate(affiliatePolicy.platformFeeRate)}에는 PG 결제 수수료가 포함됩니다.
                구매자 결제액에서 수수료를 뺀 금액이 판매자 정산액이며, 제휴 파트너를 붙이면 그 안에서
                상품별 제휴 수수료를 나눠 지급합니다.
              </p>
              <ul className="mt-4 space-y-2">
                {[
                  `판매 수수료 정률 ${formatRate(affiliatePolicy.platformFeeRate)} · PG 결제 수수료 포함`,
                  `환불 대기 ${affiliatePolicy.refundHoldDaysMin}~${affiliatePolicy.refundHoldDaysMax}일 후 에스크로 정산`,
                  "개인 제휴 파트너 지급액은 3.3% 원천징수 후 지급",
                  "단층(1단계) 제휴만 운영 · 자기 추천 수수료 없음",
                ].map((item) => (
                  <li className="flex gap-2 text-sm leading-6 text-text-secondary" key={item}>
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-[#f97316]" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  className="interactive-button inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-[#f97316] bg-[#f97316] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-95"
                  href="/seller"
                >
                  판매자 입점 안내
                </Link>
                <Link
                  className="interactive-button inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                  href="/affiliate"
                >
                  제휴 마켓 보기
                </Link>
              </div>
            </div>

            <div className="min-w-0 rounded-[var(--radius-card)] border border-border bg-background p-5">
              <p className="text-sm font-bold text-foreground">정산 예시 (판매가 30,000원)</p>
              <dl className="mt-3 grid gap-1.5 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-text-secondary">구매자 결제액</dt>
                  <dd className="font-bold text-foreground">30,000원</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-text-secondary">플랫폼 수수료 10%</dt>
                  <dd className="font-bold text-error">-3,000원</dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-border pt-2">
                  <dt className="font-semibold text-foreground">제휴 파트너 없음 · 판매자 정산</dt>
                  <dd className="font-black text-foreground">27,000원</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-text-secondary">제휴 20% 붙는 경우 · 파트너 수수료</dt>
                  <dd className="font-bold text-foreground">5,400원</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-text-secondary">제휴 20% 붙는 경우 · 판매자 정산</dt>
                  <dd className="font-black text-foreground">21,600원</dd>
                </div>
              </dl>
              <p className="mt-3 text-[11px] leading-5 text-text-muted">
                제휴 요율은 판매자가 상품별로 정합니다. 위 20%는 계산 예시입니다.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="market-links-title" className="border-t border-border bg-background py-12 sm:py-14">
        <Container>
          <h2 className="sr-only" id="market-links-title">
            함께 쓰는 스튜디오와 제휴
          </h2>
          <div className="grid min-w-0 gap-3 sm:grid-cols-3">
            <Link
              className="interactive-card flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-surface p-5"
              href="/studio/ebook"
            >
              <span className="w-fit rounded-full bg-secondary-soft px-2.5 py-1 text-[11px] font-bold text-secondary">
                STUDIO
              </span>
              <span className="mt-3 text-base font-bold text-foreground">전자책 ‘딸깍’ 스튜디오</span>
              <span className="mt-1 text-sm leading-6 text-text-secondary">
                기획부터 PDF·홍보영상 대본·크몽 등록 패키지까지 한 화면에서 준비합니다.
              </span>
            </Link>
            <Link
              className="interactive-card flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-surface p-5"
              href="/affiliate"
            >
              <span className="w-fit rounded-full bg-[#d1fae5] px-2.5 py-1 text-[11px] font-bold text-[#047857]">
                AFFILIATE
              </span>
              <span className="mt-3 text-base font-bold text-foreground">단층 제휴 마켓</span>
              <span className="mt-1 text-sm leading-6 text-text-secondary">
                상품별 제휴 링크와 홍보 키트로 소개하고, 판매 뒤 수수료를 정산받습니다.
              </span>
            </Link>
            <Link
              className="interactive-card flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-surface p-5"
              href="/cloudtem"
            >
              <span className="w-fit rounded-full bg-[#e0f2fe] px-2.5 py-1 text-[11px] font-bold text-[#0369a1]">
                0원 체험
              </span>
              <span className="mt-3 text-base font-bold text-foreground">클라우드템 AI 쇼핑몰</span>
              <span className="mt-1 text-sm leading-6 text-text-secondary">
                직원 없이 상품등록·홍보를 자동화하는 쇼핑몰을 무료로 먼저 확인합니다.
              </span>
            </Link>
          </div>
        </Container>
      </section>

      <section aria-labelledby="market-consult-title" className="mt-0 border-t border-border bg-background py-12 sm:py-14">
        <Container>
          <div className="rounded-[var(--radius-card)] border border-border bg-surface p-6 sm:p-8">
            <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div className="min-w-0">
                <h2 id="market-consult-title" className="text-xl font-bold tracking-tight sm:text-2xl">
                  입점·도입 안내
                </h2>
                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  SaaS 입점 기준과 판매 흐름은 입점 안내 페이지에, 자주 묻는 질문과 수수료·정산
                  기준은 FAQ에 정리되어 있습니다. 상담 없이 화면에서 확인하고 준비하세요.
                </p>
              </div>
              <SelfServeActions
                primaryHref="/seller"
                primaryLabel="입점 안내 보기"
                secondaryLabel="자주 묻는 질문"
              />
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
