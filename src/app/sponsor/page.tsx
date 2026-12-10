import type { Metadata } from "next";
import Link from "next/link";

import { Card, Container } from "@/components/ui";
import { FirstAdRewardBanner } from "@/components/sponsor/first-ad-reward-banner";
import { getSponsorOverview } from "@/lib/sponsor/service";
import { formatKstDateTime, formatKrw, monthLabel, phaseLabel } from "@/lib/sponsor/engine";
import { company } from "@/config/company";

export const dynamic = "force-dynamic";

const pageDescription =
  "비자이토의 1개월 스폰서 광고 자리를 최고가 입찰로 배정합니다. 월 최저 입찰가와 현재 1위 금액, 내 순위, 마감 시간을 실시간으로 확인하고 입찰하세요.";

export const metadata: Metadata = {
  alternates: { canonical: "/sponsor" },
  description: pageDescription,
  openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }],  description: pageDescription, title: "월간 스폰서 입찰 | BIZAITO" },
  title: "월간 스폰서 입찰",
};

const flow = [
  { step: "01", title: "입찰", body: "자리별 월 최저 입찰가 이상으로 금액을 제시합니다. 사업자명·연락처·랜딩 주소가 필요합니다." },
  { step: "02", title: "마감", body: "매달 20일 23:59에 마감합니다. 가장 높은 금액이 1위가 되고, 같은 금액이면 먼저 넣은 입찰이 앞섭니다." },
  { step: "03", title: "검수·결제", body: "1위 광고주는 25일까지 결제하고, 운영자가 업종·광고 문구를 검수합니다. 미결제 시 다음 순위로 넘어갑니다." },
  { step: "04", title: "게재", body: "다음 달 1일부터 1개월간 해당 자리에 노출됩니다. 광고임을 화면에 표시합니다." },
] as const;

export default async function SponsorPage() {
  const overview = await getSponsorOverview();

  return (
    <div className="min-w-0 bg-background pb-16 sm:pb-20">
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-primary">SPONSOR BIDDING</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              월간 스폰서 자리, 최고가 입찰로
            </h1>
            <p className="mt-5 text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
              비자이토의 광고 자리는 회사가 가격을 정하지 않습니다. 자리별 <strong className="font-semibold text-foreground">월 최저 입찰가</strong>만 정해 두고,
              광고주가 제시한 금액 가운데 가장 높은 곳에 1개월간 배정합니다. 업체명은 공개하지 않고 금액과 순위만 보여 드립니다.
            </p>
            <p className="mt-3 text-sm leading-6 text-text-muted">
              {monthLabel(overview.round.month)} 게재분 입찰 마감 · {formatKstDateTime(overview.round.closesAt)}
            </p>
            <FirstAdRewardBanner variant="sponsor" />
          </div>

          {!overview.durable ? (
            <p className="mt-6 rounded-xl border border-warning/30 bg-warning-soft p-4 text-sm leading-6 text-warning">
              지금은 입찰 접수가 열리기 전입니다(저장소 연결·마이그레이션 준비 중). 화면과 규칙은 그대로 동작하며, 준비가 끝나면 이 화면에서 바로 접수됩니다.
              광고 문의는 {company.email} 로 보내 주세요.
            </p>
          ) : null}
        </Container>
      </section>

      <section aria-labelledby="slots-title" className="mt-12 sm:mt-16">
        <Container>
          <h2 id="slots-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            입찰 가능한 자리
          </h2>
          <ul className="mt-6 grid min-w-0 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {overview.slots.map(({ slot, board }) => (
              <li className="min-w-0" key={slot.id}>
                <Card className="flex h-full flex-col" hoverable padding="md">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-foreground">{slot.name}</h3>
                    <span className="shrink-0 rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary">{phaseLabel(board.phase)}</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-text-muted">{slot.placement}</p>
                  <p className="mt-3 flex-1 text-sm leading-6 text-text-secondary">{slot.description}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <dt className="text-xs text-text-muted">월 최저 입찰가</dt>
                      <dd className="font-bold text-foreground">{formatKrw(slot.reservePriceKrw)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-text-muted">현재 1위</dt>
                      <dd className="font-bold text-foreground">{board.highestBidKrw === null ? "입찰 없음" : formatKrw(board.highestBidKrw)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-text-muted">참여 광고주</dt>
                      <dd className="font-semibold text-foreground">{board.bidderCount}곳</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-text-muted">마감</dt>
                      <dd className="font-semibold text-foreground">{formatKstDateTime(board.closesAt)}</dd>
                    </div>
                  </dl>
                  <Link
                    className="mt-5 inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
                    href={`/sponsor/${slot.id}`}
                  >
                    {board.highestBidKrw === null ? `${formatKrw(slot.reservePriceKrw)}부터 입찰하기` : "현황 보고 입찰하기"}
                  </Link>
                </Card>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="flow-title" className="mt-14 sm:mt-20">
        <Container>
          <h2 id="flow-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            진행 순서
          </h2>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {flow.map((item) => (
              <li className="rounded-[var(--radius-card)] border border-border bg-surface p-5" key={item.step}>
                <p className="text-xs font-bold tracking-[0.16em] text-primary">{item.step}</p>
                <p className="mt-2 text-base font-bold text-foreground">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{item.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="terms" className="mt-14 sm:mt-20" id="terms">
        <Container>
          <Card className="mx-auto max-w-4xl" padding="lg">
            <h2 className="text-xl font-bold text-foreground" id="terms">
              월간 스폰서 슬롯 배정 약관 · 고지
            </h2>
            <p className="mt-2 text-xs text-text-muted">고지 버전 sponsor-terms-2026-12-05 · 시행 2026-12-05</p>
            <ol className="mt-5 grid list-decimal gap-3 pl-5 text-sm leading-7 text-text-secondary">
              <li>
                <strong className="text-foreground">이 절차는 경매가 아닙니다.</strong> 비자이토가 운영하는 B2B 광고 지면의 1개월 배정 절차이며, 입찰은 청약의 유인이자
                광고 게재를 희망하는 의사 표시입니다. 계약은 운영자가 업종·광고 문구를 검수하고 결제를 확인한 때 성립합니다.
              </li>
              <li>
                <strong className="text-foreground">가격</strong>은 자리별 월 최저 입찰가 이상에서 광고주가 제시한 금액으로 정해지고, 부가가치세는 별도입니다. 표시된 금액은
                1개월 게재 기준입니다.
              </li>
              <li>
                <strong className="text-foreground">순위</strong>는 금액이 높은 순서로 정하고, 같은 금액이면 먼저 접수된 입찰이 앞섭니다. 다른 광고주의 상호·연락처는
                공개하지 않으며, 현재 1위 금액·참여 수·내 순위만 공개합니다.
              </li>
              <li>
                <strong className="text-foreground">마감·결제</strong>: 매달 20일 23:59에 마감하고 1위 광고주는 25일 23:59까지 결제합니다. 기한 안에 결제가 확인되지 않거나
                검수에서 게재가 거절되면 다음 순위 광고주에게 같은 조건으로 자리가 넘어갑니다.
              </li>
              <li>
                <strong className="text-foreground">게재</strong>는 다음 달 1일부터 1개월간이며, 광고임을 알 수 있도록 표시합니다. 운영 사정으로 지면이 바뀌면 같은
                슬롯의 동등 이상 위치로 대체하며, 게재가 불가능해진 경우 결제 금액을 전액 환불합니다.
              </li>
              <li>
                <strong className="text-foreground">게재할 수 없는 업종</strong>: 사행성·도박, 불법 리딩·유사투자자문, 성인·유흥, 마약·총기 등 불법 상품, 다단계·피라미드,
                원금·수익 보장 문구. 금융·대출·의료 등 규제 업종은 표시광고 기준을 확인한 뒤 게재합니다.
              </li>
              <li>
                <strong className="text-foreground">개인정보</strong>: 입찰에 입력한 사업자명·담당자 이름·연락처·이메일·랜딩 주소는 입찰 관리, 순위 안내, 결제·세금계산서
                발행 목적으로만 사용하고 게재 확정 전에는 외부에 공개하지 않습니다. 보관 기간은 입찰일로부터 1년이며, 요청 시 지체 없이 파기합니다.
              </li>
              <li>
                <strong className="text-foreground">문의·이의</strong>: {company.legalName} · {company.email} · {company.phone}. 순위·마감에 이의가 있으면 마감 후 3일 안에
                알려 주세요. 운영 기록(입찰 시각·금액)을 기준으로 확인해 드립니다.
              </li>
            </ol>
          </Card>
        </Container>
      </section>
    </div>
  );
}
