import type { Metadata } from "next";
import Link from "next/link";

import { Card, Container } from "@/components/ui";
import { FirstAdRewardCalculator } from "@/components/sponsor/first-ad-reward-calculator";
import { FirstAdRewardForm } from "@/components/sponsor/first-ad-reward-form";
import { company } from "@/config/company";
import {
  BONUS_POINTS,
  formatPoints,
  MIN_QUALIFYING_SPEND_KRW,
  POINTS_VALID_DAYS,
  POINTS_SCOPE_LABEL,
  quoteFirstAdReward,
  REWARD_EXAMPLES,
  REWARD_RATE_PERCENT,
  REWARD_TERMS_VERSION,
  won,
} from "@/lib/sponsor/reward";

export const metadata: Metadata = {
  alternates: { canonical: "/sponsor/first-ad-reward" },
  description:
    "비자이토에 유상 광고를 처음 집행하는 사업자에게 첫 집행 금액의 100%와 보너스 30만 포인트를 다음 캠페인용 무상 광고 크레딧으로 드립니다. 10만 원 이상 결제 시 40만 포인트 추가 지급.",
  openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }], 
    description: "첫 광고 1+1 · 첫 집행 금액의 100% + 보너스 30만 포인트를 다음 캠페인 무상 포인트로 지급합니다.",
    title: "첫광고 리워드 · 첫 광고 1+1 | BIZAITO",
  },
  title: "첫광고 리워드 · 첫 광고 1+1",
};

const benefits = [
  {
    tag: "1+1",
    title: "첫 집행 금액의 100%",
    body: "결제한 광고비와 같은 금액을 포인트로 더 드립니다. 상한 없이 100%입니다.",
  },
  {
    tag: `+${formatPoints(BONUS_POINTS)}`,
    title: "보너스 30만 포인트",
    body: `첫 유상 집행이 ${won(MIN_QUALIFYING_SPEND_KRW)} 이상이면 30만 포인트를 함께 적립합니다.`,
  },
  {
    tag: `${POINTS_VALID_DAYS}일`,
    title: "다음 캠페인에서 사용",
    body: "포인트는 비자이토 광고 상품 결제에만 쓸 수 있습니다. 현금 환급·출금·양도는 되지 않습니다.",
  },
] as const;

const conditions = [
  { label: "대상", value: "비자이토 유상 광고를 처음 집행하는 사업자 (또는 최근 6개월간 집행하지 않은 휴면 광고주)" },
  {
    label: "조건",
    value: `첫 유상 광고 집행 확정 · 부가세 제외 ${won(MIN_QUALIFYING_SPEND_KRW)} 이상 · 결제 완료 또는 세금계산서 발행 기준`,
  },
  {
    label: "혜택",
    value: `첫 집행 금액의 ${REWARD_RATE_PERCENT}% + 보너스 ${formatPoints(BONUS_POINTS)} (결제 원금과 별도로 추가 지급)`,
  },
  { label: "지급", value: "첫 집행 종료·정산 확인 후 7영업일 이내, 신청한 이메일로 지급 내역 안내" },
  { label: "사용처", value: POINTS_SCOPE_LABEL },
  { label: "유효기간", value: `지급일로부터 ${POINTS_VALID_DAYS}일 (기간 안에 쓰지 않으면 소멸)` },
  { label: "한도", value: "1사업자(사업자등록번호 기준) 1회 · 다른 프로모션·할인과 중복 불가" },
  { label: "제외·회수", value: "허위 사업자 정보, 중복 계정, 결제 취소·환불, 부당 이용 시 지급 취소 및 회수" },
] as const;

const flow = [
  { step: "01", title: "리워드 신청", body: "아래 신청서에 사업자 정보와 첫 집행 예정 금액을 적습니다. 광고 집행 전에 미리 신청해도 됩니다." },
  { step: "02", title: "첫 광고 집행", body: `${won(MIN_QUALIFYING_SPEND_KRW)} 이상 유상 광고를 집행하고 결제 또는 세금계산서 발행을 완료합니다.` },
  { step: "03", title: "지급 확인", body: "집행·정산이 확인되면 7영업일 이내에 포인트를 지급하고 이메일로 내역을 보냅니다." },
  { step: "04", title: "다음 캠페인 사용", body: "지급된 포인트로 다음 캠페인 광고비를 결제합니다. 초과분만 현금으로 결제합니다." },
] as const;

const faqs = [
  {
    q: "광고를 아직 하지 않았는데 신청해도 되나요?",
    a: "됩니다. 미리 신청해 두면 첫 집행이 확정되는 시점에 바로 지급 심사로 넘어갑니다. 신청만으로 포인트가 지급되지는 않습니다.",
  },
  {
    q: "포인트를 현금으로 받을 수 있나요?",
    a: "아닙니다. 첫광고 리워드는 현금 환급·출금이 되지 않는 무상 광고 크레딧입니다. 비자이토 광고 상품 결제에만 사용할 수 있고, 계정 간 이전이나 제3자 결제에는 쓸 수 없습니다.",
  },
  {
    q: "10만 원을 결제하면 광고를 얼마나 할 수 있나요?",
    a: `10만 원을 결제하면 40만 포인트가 추가로 쌓여 총 ${won(quoteFirstAdReward(100_000).usableTotalKrw)} 규모의 광고를 할 수 있습니다. 결제한 10만 원은 첫 광고에, 포인트는 다음 캠페인에 씁니다.`,
  },
  {
    q: "사업자명을 바꿔 여러 번 받을 수 있나요?",
    a: "사업자등록번호 기준으로 1회만 지급합니다. 중복 계정·허위 정보로 확인되면 지급이 취소되고 이미 지급된 포인트는 회수됩니다.",
  },
  {
    q: "리워드 포인트로 다른 광고주의 지면에도 광고할 수 있나요?",
    a: "지금은 비자이토가 직접 판매하는 지면에만 쓸 수 있습니다. 앞으로 광고주끼리 서로의 지면에 노출되는 교차 광고를 넓힐 때도 계약 상대와 정산은 비자이토 한 곳으로 두어, 포인트가 현금처럼 돌아다니지 않게 운영합니다.",
  },
] as const;

export default function FirstAdRewardPage() {
  const small = quoteFirstAdReward(REWARD_EXAMPLES[0].firstSpendKrw);
  const large = quoteFirstAdReward(REWARD_EXAMPLES[2].firstSpendKrw);

  return (
    <div className="min-w-0 bg-background pb-16 sm:pb-20">
      <section className="overflow-hidden border-b border-border bg-[linear-gradient(150deg,#fff7ed_0%,#ffffff_45%,#f7f9fc_100%)]">
        <Container className="pt-10 pb-12 sm:pt-14 sm:pb-16">
          <nav aria-label="위치" className="text-xs text-text-muted">
            <Link className="hover:text-primary" href="/sponsor">
              월간 스폰서 입찰
            </Link>
            <span aria-hidden="true"> / </span>
            <span className="text-text-secondary">첫광고 리워드</span>
          </nav>

          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(20rem,0.95fr)] lg:items-center lg:gap-14">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#ff7a18] px-3 py-1 text-xs font-black text-white">첫 광고 1+1</span>
                <p className="text-xs font-bold tracking-[0.16em] text-[#c2410c]">FIRST AD REWARD</p>
              </div>
              <h1 className="mt-4 text-3xl font-bold leading-[1.2] tracking-tight text-foreground sm:text-4xl lg:text-[2.9rem]">
                첫 광고는 1+1,
                <br />
                <span className="text-[#c2410c]">{won(MIN_QUALIFYING_SPEND_KRW)} 넘으면 {formatPoints(BONUS_POINTS)} 더</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
                비자이토에 유상 광고를 처음 집행하는 사업자에게 <strong className="font-semibold text-foreground">첫 집행 금액의 {REWARD_RATE_PERCENT}%</strong>를
                다음 캠페인용 무상 포인트로 드립니다. {won(MIN_QUALIFYING_SPEND_KRW)} 이상이면{" "}
                <strong className="font-semibold text-foreground">보너스 {formatPoints(BONUS_POINTS)}</strong>를 더해, 결제한 원금과 별도로 포인트가 쌓입니다.
              </p>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link
                  className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-[#f97316] bg-[#f97316] px-6 py-3 text-base font-semibold text-white hover:brightness-95"
                  href="#apply"
                >
                  첫광고 리워드 신청하기
                </Link>
                <Link
                  className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-6 py-3 text-base font-semibold text-foreground hover:bg-surface-subtle"
                  href="/sponsor"
                >
                  광고 자리·최저 입찰가 보기
                </Link>
              </div>

              <p className="mt-4 text-xs leading-5 text-text-muted">
                현금 환급이 아닌 무상 광고 크레딧 · 1사업자 1회 · 유효기간 {POINTS_VALID_DAYS}일 · 부가세 별도
              </p>
            </div>

            <div className="min-w-0 rounded-[var(--radius-card)] border border-[#fed7aa] bg-surface p-5 shadow-[var(--shadow-md)] sm:p-6">
              <p className="text-xs font-bold tracking-[0.14em] text-[#c2410c]">예시로 보기</p>
              <div className="mt-3 grid gap-3">
                {[small, large].map((quote) => (
                  <div className="rounded-xl border border-border bg-surface-subtle p-4" key={quote.firstSpendKrw}>
                    <p className="text-sm font-semibold text-text-secondary">
                      {won(quote.firstSpendKrw)} 이용 시 → <span className="font-bold text-foreground">{formatPoints(quote.totalPoints)} 추가 지급</span>
                    </p>
                    <p className="mt-1 text-xs text-text-muted">
                      100% 리워드 {formatPoints(quote.basePoints)} + 보너스 {formatPoints(quote.bonusPoints)} · 총 {won(quote.usableTotalKrw)} 규모 광고 가능
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] leading-5 text-text-muted">
                결제 원금은 이번 광고에 쓰이고, 포인트는 다음 캠페인에서 따로 씁니다. 1P = 1원.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="benefit-title" className="pt-12 sm:pt-14">
        <Container>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" id="benefit-title">
            세 가지가 한 번에 붙습니다
          </h2>
          <div className="mt-6 grid min-w-0 gap-4 sm:grid-cols-3">
            {benefits.map((benefit) => (
              <Card className="flex h-full min-w-0 flex-col" key={benefit.title} padding="md">
                <span className="w-fit rounded-full bg-[#fff2e8] px-2.5 py-1 text-[11px] font-black text-[#c2410c]">{benefit.tag}</span>
                <h3 className="mt-3 text-lg font-bold text-foreground">{benefit.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">{benefit.body}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="calc-title" className="mt-10 sm:mt-12">
        <Container>
          <div id="calc-title">
            <FirstAdRewardCalculator />
          </div>
        </Container>
      </section>

      <section aria-labelledby="condition-title" className="mt-12 sm:mt-14">
        <Container>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" id="condition-title">
            조건은 이렇게 정리됩니다
          </h2>
          <Card className="mt-6" padding="md">
            <dl className="grid gap-0">
              {conditions.map((condition, index) => (
                <div
                  className={`grid gap-1 py-3 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4 ${index === 0 ? "" : "border-t border-border"}`}
                  key={condition.label}
                >
                  <dt className="text-xs font-bold tracking-[0.08em] text-text-muted">{condition.label}</dt>
                  <dd className="text-sm leading-6 text-text-secondary">{condition.value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </Container>
      </section>

      <section aria-labelledby="flow-title" className="mt-12 sm:mt-14">
        <Container>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" id="flow-title">
            신청하고, 집행하고, 포인트로 다음 광고
          </h2>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {flow.map((item) => (
              <li className="rounded-[var(--radius-card)] border border-border bg-surface p-5" key={item.step}>
                <p className="text-xs font-bold tracking-[0.16em] text-[#c2410c]">{item.step}</p>
                <p className="mt-2 text-base font-bold text-foreground">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{item.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="terms" className="mt-12 scroll-mt-24 sm:mt-14" id="terms">
        <Container>
          <Card className="mx-auto max-w-4xl" padding="lg">
            <h2 className="text-xl font-bold text-foreground">첫광고 리워드 조건 · 유의사항</h2>
            <p className="mt-2 text-xs text-text-muted">고지 버전 {REWARD_TERMS_VERSION} · 시행 2026-12-06</p>
            <ol className="mt-5 grid list-decimal gap-3 pl-5 text-sm leading-7 text-text-secondary">
              <li>
                <strong className="text-foreground">리워드의 성격</strong>: 첫광고 리워드는 현금이 아니라 비자이토 광고 상품 결제에만 쓸 수 있는
                무상 포인트(광고 크레딧)입니다. 현금 환급·출금, 계정 간 이전, 제3자 결제에 사용할 수 없으며, 발행자가 비자이토 한 곳으로 한정되어
                선불전자지급수단에 해당하지 않습니다.
              </li>
              <li>
                <strong className="text-foreground">대상</strong>: 비자이토 유상 광고를 처음 집행하는 사업자 또는 최근 6개월간 집행하지 않은 휴면
                광고주입니다. 사업자등록번호 기준으로 1회만 지급합니다.
              </li>
              <li>
                <strong className="text-foreground">조건</strong>: 첫 유상 광고 집행이 확정되어야 합니다. 부가세를 제외한 집행 금액이{" "}
                {won(MIN_QUALIFYING_SPEND_KRW)} 이상이어야 하고, 결제 완료 또는 세금계산서 발행을 기준으로 확인합니다. 입찰만 하고 결제하지 않은
                경우, 결제를 취소·환불한 경우에는 지급하지 않습니다.
              </li>
              <li>
                <strong className="text-foreground">혜택</strong>: 첫 집행 확정 금액의 {REWARD_RATE_PERCENT}%와 보너스 {formatPoints(BONUS_POINTS)}를
                결제 원금과 별도로 지급합니다. 리워드 비율에는 상한이 없습니다. 예: {won(100_000)} 이용 시 {formatPoints(small.totalPoints)} 추가 지급
                (100% {formatPoints(small.basePoints)} + 보너스 {formatPoints(small.bonusPoints)}, 총 {won(small.usableTotalKrw)} 규모),{" "}
                {won(1_000_000)} 이용 시 {formatPoints(large.totalPoints)} 추가 지급(총 {won(large.usableTotalKrw)} 규모).
              </li>
              <li>
                <strong className="text-foreground">지급 시점</strong>: 집행 종료와 정산이 확인된 뒤 7영업일 이내에 지급하고, 신청한 이메일로 지급
                내역을 보냅니다. 신청만으로는 포인트가 지급되지 않습니다.
              </li>
              <li>
                <strong className="text-foreground">사용·소멸</strong>: 1포인트를 1원으로 보고 {POINTS_SCOPE_LABEL}에 사용합니다. 유효기간은 지급일로부터{" "}
                {POINTS_VALID_DAYS}일이며, 기간 안에 사용하지 않은 포인트는 소멸하고 현금으로 청구할 수 없습니다.
              </li>
              <li>
                <strong className="text-foreground">중복·회수</strong>: 다른 프로모션·할인과 중복 적용하지 않습니다. 허위 사업자 정보, 중복 계정,
                결제 취소·환불, 그 밖의 부당한 방법으로 리워드를 받은 것이 확인되면 지급을 취소하고 이미 지급한 포인트를 회수할 수 있습니다.
              </li>
              <li>
                <strong className="text-foreground">신청 정보</strong>: 사업자명·사업자등록번호·담당자 이름·연락처·이메일은 리워드 지급 대상 확인,
                세금계산서 발행, 안내 발송 목적으로만 사용하고 접수일로부터 1년 보관한 뒤 파기합니다. 자세한 내용은 개인정보처리방침을 따릅니다.
              </li>
              <li>
                <strong className="text-foreground">문의·이의</strong>: {company.legalName} · {company.email}. 지급 결과에 이의가 있으면 접수일로부터
                30일 안에 알려 주세요. 접수 기록을 기준으로 확인해 드립니다.
              </li>
            </ol>
          </Card>
        </Container>
      </section>

      <section aria-labelledby="faq-title" className="mt-12 sm:mt-14">
        <Container>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" id="faq-title">
            자주 묻는 질문
          </h2>
          <div className="mt-6 grid gap-2">
            {faqs.map((faq) => (
              <details className="group rounded-[var(--radius-card)] border border-border bg-surface p-5" key={faq.q}>
                <summary className="cursor-pointer list-none text-sm font-bold text-foreground marker:hidden">
                  <span className="mr-2 text-[#c2410c]">Q</span>
                  {faq.q}
                </summary>
                <p className="mt-2 pl-6 text-sm leading-6 text-text-secondary">{faq.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="apply-title" className="mt-12 scroll-mt-24 sm:mt-14" id="apply">
        <Container>
          <div className="mx-auto max-w-3xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" id="apply-title">
              첫광고 리워드 신청하기
            </h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              광고 집행 전에 미리 신청해 주세요. 첫 집행이 확정되면 지급 심사로 넘어갑니다. 광고 자리는{" "}
              <Link className="font-semibold text-primary underline" href="/sponsor">
                월간 스폰서 입찰
              </Link>
              에서 직접 고르실 수 있습니다.
            </p>
            <Card className="mt-6" padding="md">
              <FirstAdRewardForm initialSpendKrw={REWARD_EXAMPLES[0].firstSpendKrw} />
            </Card>
            <p className="mt-4 text-xs leading-5 text-text-muted">
              셀프 광고주도 같은 혜택을 받습니다. <Link className="underline hover:text-primary" href="/seller">입점·광고 문의</Link>에서 상품을
              등록하고 첫 광고를 집행할 때도 이 리워드를 신청할 수 있습니다.
            </p>
          </div>
        </Container>
      </section>
    </div>
  );
}
