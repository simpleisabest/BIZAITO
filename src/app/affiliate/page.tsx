import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/ui";
import {
  affiliatePolicy,
  affiliateProducts,
  calculateEarnings,
  formatKrw,
  formatRate,
} from "@/config/affiliate";

import { AffiliatePromoKit, AffiliateSimulator } from "./affiliate-tools";

const pageDescription =
  "한 계정으로 구매자·판매자·제휴 파트너를 오가는 클릭뱅크형 단층 제휴 마켓. 상품별 제휴 링크 발급, 홍보 키트, 수수료 10%(PG 포함) 정산, 단층 제휴·자기 추천 차단·에스크로 정산 원칙을 안내합니다.";

export const metadata: Metadata = {
  alternates: { canonical: "/affiliate" },
  title: "제휴 마켓 (AFFILIATE)",
  description: pageDescription,
  openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }],  description: pageDescription, title: "BIZAITO AFFILIATE · 단층 제휴 마켓" },
};

const roles = [
  {
    badge: "BUYER",
    title: "구매자",
    line: "필요한 SaaS와 전자책을 비교하고 구매합니다. 구매 내역과 이용 권한이 한 계정에 쌓입니다.",
    tone: "bg-primary-soft text-primary",
  },
  {
    badge: "SELLER",
    title: "제작·판매자",
    line: "내 상품을 등록하고 가격과 제휴 수수료율을 정합니다. 판매 수수료는 정률 10%(PG 포함)입니다.",
    tone: "bg-accent-soft text-accent-foreground",
  },
  {
    badge: "PARTNER",
    title: "제휴 파트너",
    line: "상품별 제휴 링크와 홍보 키트로 소개하고, 판매가 일어나면 수수료를 받습니다.",
    tone: "bg-secondary-soft text-secondary",
  },
] as const;

const integrity = [
  {
    title: "단층(1단계) 제휴만 허용",
    line: "내가 소개한 구매에 대해서만 수수료를 받습니다. 제휴 파트너가 데려온 파트너의 실적을 다시 나누는 다단계·방문판매 구조는 운영하지 않습니다.",
  },
  {
    title: "자기 추천(Self-referral) 차단",
    line: "내 제휴 링크로 내가 구매하는 경우 수수료를 지급하지 않습니다. 계정·결제수단·접속 환경이 같은 경우 정산에서 제외합니다.",
  },
  {
    title: "환불 대기 후 에스크로 정산",
    line: `구매 확정 후 ${affiliatePolicy.refundHoldDaysMin}~${affiliatePolicy.refundHoldDaysMax}일의 환불 대기 기간을 두고, 취소·환불이 없는 건만 에스크로에서 정산합니다.`,
  },
  {
    title: "원천징수 2.2% 안내",
    line: "개인 파트너에게 지급하는 수수료는 소득세·지방소득세를 합한 2.2%를 원천징수한 뒤 지급하고, 지급 내역을 제공합니다. 2027-01-01 지급분부터 적용되며 의료보건·보험모집인·방문판매원·음료배달 등 예외 업종은 3.3%를 유지합니다.",
  },
  {
    title: "통신판매중개업 고지",
    line: "BIZAITO는 판매자와 구매자를 연결하는 통신판매중개자이며, 상품 정보와 거래 조건의 최종 책임은 판매자에게 있습니다. 화면마다 판매자를 표시합니다.",
  },
  {
    title: "제휴 고지 의무",
    line: "파트너는 게시물에 경제적 이해관계(제휴 링크·수수료)를 표시해야 합니다. 홍보 키트에 고지 문구를 기본으로 넣었습니다.",
  },
] as const;

const faqs = [
  {
    question: "제휴 수수료율은 누가 정하나요?",
    answer:
      "판매자가 상품별로 정합니다. BIZAITO가 정한 범위 안에서 설정하며, 상품 페이지에 실제 적용 요율을 표시합니다. 이 페이지의 요율은 계산 예시입니다.",
  },
  {
    question: "플랫폼 수수료는 얼마인가요?",
    answer: `판매 수수료는 정률 ${formatRate(affiliatePolicy.platformFeeRate)}이며 PG 결제 수수료를 포함합니다. 구매자 결제액에서 먼저 차감하고, 남은 금액을 판매자와 제휴 파트너가 나눕니다.`,
  },
  {
    question: "정산은 언제 되나요?",
    answer: `구매 확정 후 ${affiliatePolicy.refundHoldDaysMin}~${affiliatePolicy.refundHoldDaysMax}일의 환불 대기 기간이 지나고 취소·환불이 없으면 에스크로에서 정산합니다. 개인 파트너 지급액은 2.2% 원천징수 후 지급됩니다(2027-01-01 지급분부터, 의료보건·보험모집인·방문판매원·음료배달 등 예외 업종 3.3% 유지).`,
  },
  {
    question: "다단계처럼 하위 파트너 수수료도 받을 수 있나요?",
    answer:
      "아니요. BIZAITO는 단층(1단계) 제휴만 운영합니다. 내가 직접 소개한 판매에 대해서만 수수료가 발생하며, 하위 조직 실적에 대한 보상은 없습니다.",
  },
  {
    question: "지금 바로 제휴 링크를 받을 수 있나요?",
    answer:
      "제휴 파트너 계정과 링크 발급 기능은 준비 중입니다. 지금은 이 페이지의 시뮬레이터와 홍보 키트로 구조를 확인하고, 링크 발급이 열리면 회원 화면에서 직접 발급합니다. 자세한 일정은 FAQ에서 안내합니다.",
  },
] as const;

const examplePrice = 30000;
const exampleRates = [0.1, 0.2, 0.3] as const;

export default function AffiliatePage() {
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#ecfdf5_0%,#ffffff_32%)] pb-16 sm:pb-20">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#047857]">BIZAITO AFFILIATE</p>
              <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                클릭뱅크형 단층 제휴 마켓
                <br />
                <span className="bg-[linear-gradient(120deg,#047857_0%,#0d9488_55%,#123a8c_100%)] bg-clip-text text-transparent">
                  한 계정으로 셋 다 됩니다
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
                구매자, 제작·판매자, 제휴 파트너를 한 계정에서 오갑니다. 상품별 제휴 링크를 만들고
                홍보 키트로 소개하면, 판매가 일어난 뒤 수수료가 정산됩니다. 구조는 단층(1단계)만
                운영합니다.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                <span className="rounded-full border border-[#047857]/20 bg-white px-3 py-1 text-xs font-bold text-[#047857]">
                  단층 1단계만
                </span>
                <span className="rounded-full border border-[#047857]/20 bg-white px-3 py-1 text-xs font-bold text-[#047857]">
                  판매 수수료 {formatRate(affiliatePolicy.platformFeeRate)} · PG 포함
                </span>
                <span className="rounded-full border border-[#047857]/20 bg-white px-3 py-1 text-xs font-bold text-[#047857]">
                  환불 대기 후 에스크로 정산
                </span>
                <span className="rounded-full border border-[#047857]/20 bg-white px-3 py-1 text-xs font-bold text-[#047857]">
                  원천징수 2.2% 안내
                </span>
              </div>

              <div className="mt-7 flex flex-col gap-2 sm:flex-row">
                <Link
                  className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-[#047857] bg-[#047857] px-6 py-3 text-sm font-bold text-white hover:brightness-95"
                  href="#products"
                >
                  제휴 상품 보기
                </Link>
                <Link
                  className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                  href="#simulator"
                >
                  수익 계산하기
                </Link>
              </div>
            </div>

            <aside className="min-w-0 rounded-[var(--radius-card)] border border-[#a7f3d0] bg-white p-5 text-sm leading-6 shadow-sm">
              <p className="text-xs font-bold tracking-[0.14em] text-[#047857]">정산 한눈에</p>
              <dl className="mt-3 space-y-2">
                <div className="flex justify-between gap-2 border-b border-border pb-2">
                  <dt className="text-text-secondary">플랫폼 수수료</dt>
                  <dd className="font-black text-foreground">{formatRate(affiliatePolicy.platformFeeRate)} (PG 포함)</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-border pb-2">
                  <dt className="text-text-secondary">제휴 수수료</dt>
                  <dd className="font-bold text-foreground">판매자가 상품별 설정</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-border pb-2">
                  <dt className="text-text-secondary">환불 대기</dt>
                  <dd className="font-bold text-foreground">
                    {affiliatePolicy.refundHoldDaysMin}~{affiliatePolicy.refundHoldDaysMax}일
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-text-secondary">원천징수</dt>
                  <dd className="font-bold text-foreground">{formatRate(affiliatePolicy.withholdingTaxRate)}</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs leading-5 text-text-muted">
                예: {formatKrw(examplePrice)} 상품 판매 시 플랫폼 수수료 {formatKrw(examplePrice * affiliatePolicy.platformFeeRate)}
                를 빼고 남은 {formatKrw(examplePrice * (1 - affiliatePolicy.platformFeeRate))}를 나눕니다.
              </p>
            </aside>
          </div>
        </Container>
      </section>

      <section aria-labelledby="roles-title" className="mt-12 sm:mt-16">
        <Container>
          <h2 id="roles-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            하나의 계정, 세 가지 역할
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            역할을 바꾸는 데 새 계정이 필요하지 않습니다. 산 상품, 판 상품, 소개한 상품이 모두 같은
            계정의 기록으로 남습니다.
          </p>
          <div className="mt-6 grid min-w-0 gap-3 sm:grid-cols-3">
            {roles.map((role) => (
              <article className="min-w-0 rounded-[var(--radius-card)] border border-border bg-surface p-5" key={role.badge}>
                <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-black tracking-[0.12em] ${role.tone}`}>
                  {role.badge}
                </span>
                <h3 className="mt-3 text-base font-bold text-foreground">{role.title}</h3>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{role.line}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="products-title" className="mt-14 border-t border-border bg-surface py-14" id="products">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-[#047857]">AFFILIATE PRODUCTS</p>
              <h2 id="products-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                지금 소개할 수 있는 상품
              </h2>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                실제 운영 중인 솔루션입니다. 아래 요율은 계산 예시이며, 실제 요율은 상품 등록 시
                판매자가 확정합니다.
              </p>
            </div>
            <Link
              className="interactive-button inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
              href="/store"
            >
              STORE 전체 보기
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <ul className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {affiliateProducts.map((product) => {
              const sample = calculateEarnings(examplePrice, product.exampleRate, 1);
              return (
                <li className="min-w-0 rounded-[var(--radius-card)] border border-border bg-background p-4" key={product.slug}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-foreground">{product.name}</p>
                    <span className="shrink-0 rounded-full bg-secondary-soft px-2 py-0.5 text-[11px] font-bold text-secondary">
                      예시 {formatRate(product.exampleRate)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold text-text-muted">{product.category}</p>
                  <p className="mt-2 text-xs leading-5 text-text-secondary">{product.tagline}</p>
                  <dl className="mt-3 grid gap-1 border-t border-border pt-2 text-[11px]">
                    <div className="flex justify-between gap-2">
                      <dt className="text-text-muted">{formatKrw(examplePrice)} 판매 시 제휴 수수료</dt>
                      <dd className="font-bold text-foreground">{formatKrw(sample.affiliateGross)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-text-muted">원천징수 후 실수령</dt>
                      <dd className="font-black text-primary">{formatKrw(sample.affiliateNet)}</dd>
                    </div>
                  </dl>
                  <Link
                    className="mt-2 inline-flex text-[11px] font-semibold text-primary hover:text-primary-hover"
                    href={product.storeHref}
                  >
                    STORE에서 상품 보기 →
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="simulator-title" className="mt-14 sm:mt-16" id="simulator">
        <Container>
          <h2 id="simulator-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            판매가·수수료율로 정산 계산
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            판매자와 제휴 파트너가 각각 얼마를 받는지 미리 확인하세요. 플랫폼 수수료{" "}
            {formatRate(affiliatePolicy.platformFeeRate)}를 먼저 차감하는 순서를 그대로 계산합니다.
          </p>
          <div className="mt-6">
            <AffiliateSimulator />
          </div>
        </Container>
      </section>

      <section aria-labelledby="promo-title" className="mt-10">
        <Container>
          <h2 className="sr-only" id="promo-title">
            홍보 키트
          </h2>
          <AffiliatePromoKit />
        </Container>
      </section>

      <section aria-labelledby="integrity-title" className="mt-14 border-t border-border bg-surface py-14">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#047857]">INTEGRITY</p>
            <h2 id="integrity-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              법적·보안 무결성 설계
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
              제휴 마켓은 판매와 소개가 반복되는 구조라서, 수익 구조보다 먼저 지켜야 할 선이
              있습니다. BIZAITO는 아래 원칙을 화면과 정산에 함께 적용합니다.
            </p>
          </div>

          <div className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {integrity.map((item) => (
              <article className="min-w-0 rounded-[var(--radius-card)] border border-border bg-background p-5" key={item.title}>
                <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-text-secondary">{item.line}</p>
              </article>
            ))}
          </div>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-sm">
              <caption className="sr-only">
                판매가 {formatKrw(examplePrice)} 기준 제휴 수수료율별 정산 예시
              </caption>
              <thead>
                <tr className="border-b border-border text-left text-xs text-text-muted">
                  <th className="py-2 pr-3 font-bold">구분</th>
                  {exampleRates.map((rate) => (
                    <th className="py-2 pr-3 font-bold" key={rate}>
                      제휴 {formatRate(rate)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const rows = exampleRates.map((rate) => calculateEarnings(examplePrice, rate, 1));
                  return [
                    { label: "구매자 결제액", values: rows.map((row) => row.gross) },
                    { label: `플랫폼 수수료 ${formatRate(affiliatePolicy.platformFeeRate)}`, values: rows.map((row) => row.platformFee) },
                    { label: "제휴 수수료", values: rows.map((row) => row.affiliateGross) },
                    { label: "원천징수 2.2%", values: rows.map((row) => row.withholding) },
                    { label: "제휴 마케터 실수령", values: rows.map((row) => row.affiliateNet) },
                    { label: "판매자 정산액", values: rows.map((row) => row.sellerNet) },
                  ].map((row) => (
                    <tr className="border-b border-border last:border-0" key={row.label}>
                      <th className="py-2 pr-3 text-left font-semibold text-text-secondary">{row.label}</th>
                      {row.values.map((value, index) => (
                        <td className="py-2 pr-3 font-bold text-foreground" key={`${row.label}-${exampleRates[index]}`}>
                          {formatKrw(value)}
                        </td>
                      ))}
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-5 text-text-muted">
            표는 {formatKrw(examplePrice)} 상품 1건 판매 기준 계산 예시입니다. 실제 정산액은 상품 가격,
            제휴 요율, 할인·쿠폰, 환불 여부에 따라 달라집니다.
          </p>
        </Container>
      </section>

      <section aria-labelledby="affiliate-faq-title" className="mt-14 sm:mt-16">
        <Container>
          <div className="mx-auto max-w-3xl">
            <h2 id="affiliate-faq-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
              자주 묻는 질문
            </h2>
            <dl className="mt-5 space-y-3">
              {faqs.map((faq) => (
                <div className="rounded-[var(--radius-card)] border border-border bg-surface p-5" key={faq.question}>
                  <dt className="text-sm font-bold text-foreground">{faq.question}</dt>
                  <dd className="mt-2 text-sm leading-6 text-text-secondary">{faq.answer}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 rounded-[var(--radius-card)] border border-border bg-surface-subtle p-5 text-xs leading-6 text-text-secondary">
              <p className="font-bold text-foreground">고지</p>
              <p className="mt-2">
                BIZAITO는 통신판매중개자로서 판매자와 구매자를 연결합니다. 상품의 내용, 가격, 거래
                조건에 대한 책임은 각 판매자에게 있습니다. 제휴 프로그램은 단층(1단계)으로만
                운영하며, 다단계·방문판매 형태의 보상 구조를 제공하지 않습니다.
              </p>
              <p className="mt-2">
                파트너는 게시물에 경제적 이해관계를 표시해야 하며, 허위·과장 표현으로 수익을
                보장해서는 안 됩니다.{" "}
                <Link className="font-semibold text-primary hover:text-primary-hover" href="/terms">
                  이용약관
                </Link>
                과{" "}
                <Link className="font-semibold text-primary hover:text-primary-hover" href="/privacy">
                  개인정보처리방침
                </Link>
                을 함께 확인해 주세요.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
