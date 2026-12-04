import type { Metadata } from "next";
import Link from "next/link";

import { ConsultActions } from "@/components/consult/consult-actions";
import { Container } from "@/components/ui";
import { company } from "@/config/company";

const pageDescription =
  "SaaS 정보만 정리하면 BIZAITO MARKET 입점을 신청할 수 있습니다. AI가 상세페이지 초안을 만들고, 검토·공개 후 판매와 정산으로 이어집니다.";

export const metadata: Metadata = {
  alternates: { canonical: "/seller" },
  title: "SaaS 입점 안내",
  description: pageDescription,
  openGraph: { description: pageDescription, title: "BIZAITO MARKET 입점 안내" },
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
    description: "SaaS 이름, 공식 URL, 한 줄 소개, 가격 유형, 담당 연락처를 카카오톡으로 보냅니다.",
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
    output: "MARKET 공개",
  },
  {
    step: "04",
    title: "판매·정산",
    description: "회원 결제, 이용 권한, 판매 내역, 정산을 한 흐름으로 관리합니다.",
    output: "판매·정산",
  },
] as const;

const readyItems = [
  "MARKET 카탈로그와 솔루션 소개 화면",
  "회원가입·로그인·계정 관리 (Google·이메일)",
  "입점 문의 접수 (카카오톡·전화)",
  "솔루션 공식 URL 연결과 운영 상태 표시",
] as const;

const buildingItems = [
  "셀러용 SaaS 등록 화면과 입력 검증",
  "AI 상세페이지 초안 생성과 셀러 편집",
  "MARKET 내 결제·주문·이용 권한",
  "판매 정산·세무 문서와 셀러 대시보드",
] as const;

const faqs = [
  {
    question: "지금 바로 판매할 수 있나요?",
    answer:
      "아직 MARKET 안에서 결제와 주문은 열리지 않았습니다. 지금은 입점 사전 신청과 상담을 받고, 상세페이지·결제 기능이 열리는 순서대로 안내드립니다.",
  },
  {
    question: "수수료와 정산 조건은 어떻게 되나요?",
    answer:
      "확정된 수수료율을 먼저 공지하지 않습니다. 계약 전에 판매 유형, 정산 주기, 세무 처리 조건을 문서로 안내하고 동의를 받은 뒤 진행합니다.",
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
              만들고, 셀러가 확인한 뒤 MARKET에 공개합니다. 지금은 입점 사전 신청을 받습니다.
            </p>
            <div className="mt-7 flex flex-col gap-2 sm:flex-row">
              <a
                className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-[#f97316] bg-[#f97316] px-6 py-3 text-sm font-semibold text-white hover:brightness-95"
                href={company.kakaoChannelUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                1:1 카톡으로 입점 신청
              </a>
              <a
                className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                href="#flow"
              >
                판매 흐름 보기
              </a>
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
                  "가격 유형 (무료 / 구독 / 일회성 / 별도 견적)",
                  "담당자 연락처와 응답 가능 시간",
                ].map((item) => (
                  <li className="flex gap-2 text-sm leading-6 text-text-secondary" key={item}>
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-[#f97316]" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-6 text-text-muted">
                정리되지 않아도 괜찮습니다. 상담에서 함께 정리합니다.
              </p>
              <div className="mt-6">
                <ConsultActions />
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
            <Link className="font-semibold text-primary hover:text-primary-hover" href="/market">
              MARKET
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
