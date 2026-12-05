import type { Metadata } from "next";
import Link from "next/link";

import { SelfServeActions } from "@/components/consult/self-serve-actions";
import { Container } from "@/components/ui";
import { affiliatePolicy, formatRate } from "@/config/affiliate";

const pageDescription =
  "SaaS 정보만 정리하면 BIZAITO STORE 입점을 신청할 수 있습니다. AI가 상세페이지 초안을 만들고, 검토·공개 후 판매와 정산으로 이어집니다.";

export const metadata: Metadata = {
  alternates: { canonical: "/seller" },
  title: "SaaS 입점 안내",
  description: pageDescription,
  openGraph: { description: pageDescription, title: "BIZAITO STORE 입점 안내" },
};

const sellerTypes = [
  {
    title: "AI SaaS · 자동화 도구",
    description: "업무 자동화, 콘텐츠 생성, 고객 관리처럼 반복 업무를 줄이는 솔루션",
  },
  {
    title: "업종별 버티컬 솔루션",
    description: "병원·학원·쇼핑몰·부동산처럼 특정 업종에 특화된 운영 도구",
  },
  {
    title: "템플릿 · 에이전트",
    description: "랜딩 템플릿, 프롬프트 세트, AI 에이전트처럼 바로 적용하는 디지털 상품",
  },
  {
    title: "제작·컨설팅 서비스",
    description: "웹·앱 제작, 마케팅·SEO, AI 도입 컨설팅처럼 결과물을 파는 전문가 서비스",
  },
] as const;

const flow = [
  {
    step: "01",
    title: "입점 신청",
    description: "상품 이름, 공식 URL, 한 줄 소개, 가격(무료 0원 또는 9,900원 이상), 담당자 이메일을 정리해 제출합니다.",
    output: "신청 접수",
  },
  {
    step: "02",
    title: "AI 상세페이지 초안",
    description: "입력한 정보를 바탕으로 AI가 소개 구조와 문구 초안을 만듭니다.",
    output: "상세페이지 초안",
  },
  {
    step: "03",
    title: "검토·공개",
    description: "셀러가 초안을 수정하고, BIZAITO가 출처·권리·링크를 확인한 뒤 공개합니다.",
    output: "STORE 공개",
  },
  {
    step: "04",
    title: "판매·정산",
    description: "회원 결제, 이용 권한, 판매 내역, 정산을 한 흐름으로 관리합니다.",
    output: "판매·정산",
  },
] as const;

const readyItems = [
  "STORE 카탈로그와 솔루션 소개 화면",
  "회원가입·로그인·계정 관리 (Google·이메일)",
  "입점 사전 신청 안내 페이지",
  "솔루션 공식 URL 연결과 운영 상태 표시",
  `판매 수수료 정률 ${formatRate(affiliatePolicy.platformFeeRate)} (PG 포함) 기준 공개`,
] as const;

const buildingItems = [
  "셀러용 SaaS 등록 화면과 입력 검증",
  "AI 상세페이지 초안 생성과 셀러 편집",
  "외부 셀러 상품의 스토어 결제·주문·이용 권한",
  "판매 정산·세무 문서와 셀러 대시보드",
] as const;

const faqs = [
  {
    question: "지금 바로 판매할 수 있나요?",
    answer:
      "BIZAITO가 직접 만든 전자책·세팅·강의는 스토어에서 결제·다운로드까지 운영 중입니다. 외부 셀러의 SaaS·디지털 상품은 입점 사전 신청을 받고 있고, 등록 화면과 정산이 열리는 순서대로 안내드립니다.",
  },
  {
    question: "가격은 얼마로 정할 수 있나요?",
    answer:
      "무료(0원)로 공개하거나, 9,900원 이상의 유료로만 판매할 수 있습니다. 9,900원 미만의 유료 상품은 입점 심사에서 반려합니다. 무료 상품은 결제 없이 바로 체험·다운로드 흐름으로 연결합니다.",
  },
  {
    question: "수수료와 정산 조건은 어떻게 되나요?",
    answer: `판매 수수료는 정률 ${formatRate(affiliatePolicy.platformFeeRate)}이며 PG 결제 수수료를 포함합니다. 구매 확정 후 ${affiliatePolicy.refundHoldDaysMin}~${affiliatePolicy.refundHoldDaysMax}일의 환불 대기 기간을 두고 취소·환불이 없는 건만 정산합니다. 제휴 파트너를 붙이는 경우 상품별 제휴 수수료율을 판매자가 정하며, 파트너 지급액에는 3.3% 원천징수가 적용됩니다.`,
  },
  {
    question: "어떤 SaaS든 등록할 수 있나요?",
    answer:
      "출처와 권리가 확인되고, 실제로 사용할 수 있는 솔루션만 공개합니다. 확인되지 않은 성과·후기·평점은 등록하지 않습니다.",
  },
] as const;

export default function SellerPage() {
  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#eef2ff_0%,#ffffff_30%)] pb-16 sm:pb-20">
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">FOR SELLERS</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              SaaS 입점 안내
            </h1>
            <p className="mt-5 text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
              페이지를 직접 만들지 않아도 됩니다. 가진 SaaS 정보만 정리하면 AI가 상세페이지 초안을
              만들고, 셀러가 확인한 뒤 STORE에 공개합니다. 지금은 입점 사전 신청을 받습니다.
            </p>
            <div className="mt-7 flex flex-col gap-2 sm:flex-row">
              <a
                className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-[#f97316] bg-[#f97316] px-6 py-3 text-sm font-semibold text-white hover:brightness-95"
                href="#flow"
              >
                입점 절차 보기
              </a>
              <Link
                className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                href="/faq#store"
              >
                자주 묻는 질문
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="who-title" className="mt-12 sm:mt-16">
        <Container>
          <h2 id="who-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            이런 솔루션을 기다립니다
          </h2>
          <ul className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2">
            {sellerTypes.map((item) => (
              <li
                className="min-w-0 rounded-[var(--radius-card)] border border-border bg-surface p-5"
                key={item.title}
              >
                <p className="text-base font-bold text-foreground">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{item.description}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="flow-title" className="mt-14 border-t border-border bg-surface py-14" id="flow">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">SELLER FLOW</p>
            <h2 id="flow-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              등록에서 정산까지 네 단계
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
              각 단계는 셀러가 직접 확인합니다. AI는 초안과 정리를 돕고, 공개와 판매 조건은
              사람이 결정합니다.
            </p>
          </div>

          <ol className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {flow.map((item) => (
              <li
                className="flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-background p-5"
                key={item.step}
              >
                <p className="text-xs font-black tracking-[0.14em] text-[#c2410c]">{item.step}</p>
                <p className="mt-2 text-base font-bold text-foreground">{item.title}</p>
                <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">{item.description}</p>
                <p className="mt-4 rounded-full bg-primary-soft px-2.5 py-1 text-center text-[11px] font-bold text-primary">
                  {item.output}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-6 grid min-w-0 gap-4 lg:grid-cols-2">
            <div className="rounded-[var(--radius-card)] border border-border bg-background p-5">
              <p className="text-sm font-bold text-success">지금 준비된 것</p>
              <ul className="mt-3 space-y-2">
                {readyItems.map((item) => (
                  <li className="flex gap-2 text-sm leading-6 text-text-secondary" key={item}>
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-success" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[var(--radius-card)] border border-border bg-background p-5">
              <p className="text-sm font-bold text-warning">구축 중인 것</p>
              <ul className="mt-3 space-y-2">
                {buildingItems.map((item) => (
                  <li className="flex gap-2 text-sm leading-6 text-text-secondary" key={item}>
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-warning" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="fee-title" className="mt-0 border-t border-border bg-surface py-14">
        <Container>
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">FEE & SETTLEMENT</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl" id="fee-title">
                판매 수수료와 정산 기준
              </h2>
              <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
                BIZAITO 판매 수수료는 정률 {formatRate(affiliatePolicy.platformFeeRate)}이며, PG 결제 수수료를
                포함한 값입니다. 결제 수수료를 따로 더 때지 않습니다.
              </p>

              <dl className="mt-5 grid gap-2">
                {[
                  { term: "플랫폼 판매 수수료", desc: `정률 ${formatRate(affiliatePolicy.platformFeeRate)} · PG 수수료 포함` },
                  { term: "정산 시점", desc: `구매 확정 후 ${affiliatePolicy.refundHoldDaysMin}~${affiliatePolicy.refundHoldDaysMax}일 환불 대기 후 에스크로 정산` },
                  { term: "제휴 수수료", desc: "판매자가 상품별로 설정 · 판매자 정산액에서 지급" },
                  { term: "원천징수", desc: `개인 제휴 파트너 지급액 ${formatRate(affiliatePolicy.withholdingTaxRate)}` },
                  { term: "제휴 구조", desc: "단층(1단계)만 운영 · 다단계·방문판매 구조 없음" },
                ].map((item) => (
                  <div className="rounded-xl border border-border bg-background p-3" key={item.term}>
                    <dt className="text-xs font-bold text-foreground">{item.term}</dt>
                    <dd className="mt-0.5 text-sm leading-6 text-text-secondary">{item.desc}</dd>
                  </div>
                ))}
              </dl>

              <p className="mt-4 text-sm leading-6 text-text-muted">
                결제·정산 기능은 아직 열리지 않았습니다. 열리는 시점에 판매자 화면에서 정산 내역을
                확인할 수 있고, 세무 처리는 계약 전에 문서로 다시 안내합니다.
              </p>
            </div>

            <div className="min-w-0 rounded-[var(--radius-card)] border border-border bg-background p-5">
              <p className="text-sm font-bold text-foreground">판매가별 정산 예시</p>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[22rem] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs text-text-muted">
                      <th className="py-2 pr-3 font-bold">판매가</th>
                      <th className="py-2 pr-3 font-bold">수수료 {formatRate(affiliatePolicy.platformFeeRate)}</th>
                      <th className="py-2 pr-3 font-bold">판매자 정산</th>
                      <th className="py-2 font-bold">제휴 20% 시 정산</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[10000, 30000, 50000].map((price) => (
                      <tr className="border-b border-border last:border-0" key={price}>
                        <td className="py-2 pr-3 font-semibold text-foreground">{price.toLocaleString("ko-KR")}원</td>
                        <td className="py-2 pr-3 text-text-secondary">
                          {(price * affiliatePolicy.platformFeeRate).toLocaleString("ko-KR")}원
                        </td>
                        <td className="py-2 pr-3 font-bold text-foreground">
                          {(price * (1 - affiliatePolicy.platformFeeRate)).toLocaleString("ko-KR")}원
                        </td>
                        <td className="py-2 font-bold text-foreground">
                          {Math.round(price * (1 - affiliatePolicy.platformFeeRate) * 0.8).toLocaleString("ko-KR")}원
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11px] leading-5 text-text-muted">
                제휴 20%는 계산 예시입니다. 실제 요율은 판매자가 상품별로 정합니다. 제휴 파트너
                지급액에는 3.3% 원천징수가 적용됩니다. 자세한 계산은{" "}
                <Link className="font-semibold text-primary hover:text-primary-hover" href="/affiliate">
                  제휴 마켓
                </Link>
                에서 확인하세요.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="apply-title" className="mt-0 border-t border-border bg-background py-14">
        <Container>
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <h2 id="apply-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
                신청할 때 보내주세요
              </h2>
              <ul className="mt-4 space-y-2">
                {[
                  "SaaS 이름과 공식 URL",
                  "한 줄 소개와 주요 기능 3개",
                  "가격 (무료 0원 또는 9,900원 이상 · 구독·일회성·별도 견적)",
                  "담당자 연락처와 응답 가능 시간",
                ].map((item) => (
                  <li className="flex gap-2 text-sm leading-6 text-text-secondary" key={item}>
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-[#f97316]" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-6 text-text-muted">
                정리되지 않아도 괜찮습니다. 입점 안내의 단계별 기준을 보며 준비하고, 신청 화면이
                열리면 직접 제출합니다.
              </p>
              <div className="mt-6">
                <SelfServeActions
                  primaryHref="/faq#store"
                  primaryLabel="입점 FAQ 보기"
                  secondaryHref="/store"
                  secondaryLabel="STORE 둘러보기"
                />
              </div>
            </div>

            <div className="min-w-0">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">자주 묻는 질문</h2>
              <dl className="mt-4 space-y-3">
                {faqs.map((faq) => (
                  <div className="rounded-[var(--radius-card)] border border-border bg-surface p-5" key={faq.question}>
                    <dt className="text-sm font-bold text-foreground">{faq.question}</dt>
                    <dd className="mt-2 text-sm leading-6 text-text-secondary">{faq.answer}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <p className="mt-8 rounded-xl border border-border bg-surface-subtle px-4 py-3 text-sm leading-6 text-text-secondary">
            스토어의 대표 솔루션은{" "}
            <Link className="font-semibold text-primary hover:text-primary-hover" href="/store">
              STORE
            </Link>
            에서 확인하실 수 있습니다. 도구만 무료로 둘러보려면{" "}
            <Link className="font-semibold text-primary hover:text-primary-hover" href="/tools">
              TOOLS
            </Link>
            로 이동하세요.
          </p>
        </Container>
      </section>
    </div>
  );
}
