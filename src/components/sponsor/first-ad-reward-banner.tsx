import Link from "next/link";

import { BONUS_POINTS, formatPoints, quoteFirstAdReward, won } from "@/lib/sponsor/reward";

/**
 * 첫광고 리워드 안내 띠.
 *
 * - 홈과 /sponsor 두 곳에서 같은 문구·같은 숫자를 쓴다(숫자는 lib/sponsor/reward.ts 계산 결과).
 * - 광고 상품을 파는 화면이므로 "광고"라는 표시는 기존 스폰서 배너가 담당하고, 이 띠는 프로모션 안내다.
 */

type Props = Readonly<{ variant?: "home" | "sponsor" }>;

export function FirstAdRewardBanner({ variant = "home" }: Props) {
  const example = quoteFirstAdReward(100_000);
  const big = quoteFirstAdReward(1_000_000);

  if (variant === "sponsor") {
    return (
      <div className="mt-6 rounded-[var(--radius-card)] border border-[#fed7aa] bg-[linear-gradient(120deg,#fff7ed_0%,#ffffff_55%)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-[#ff7a18] px-2.5 py-1 text-[11px] font-black text-white">첫 광고 1+1</span>
          <p className="text-xs font-bold tracking-[0.14em] text-[#c2410c]">FIRST AD REWARD</p>
        </div>
        <p className="mt-3 text-lg font-bold leading-7 tracking-tight text-foreground sm:text-xl">
          광고가 처음이라면, 첫 집행 금액의 100% + {formatPoints(BONUS_POINTS)}를 포인트로 더 드립니다
        </p>
        <p className="mt-2 text-sm leading-6 text-text-secondary">
          첫 유상 집행 {won(example.firstSpendKrw)} 이상이면 <strong className="font-semibold text-foreground">{formatPoints(example.totalPoints)} 추가 지급</strong>
          (총 {won(example.usableTotalKrw)} 규모). 현금 환급은 되지 않는 무상 광고 크레딧이며, 1사업자 1회·유효기간 90일입니다.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link
            className="interactive-button inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] border border-[#f97316] bg-[#f97316] px-4 py-2 text-sm font-semibold text-white hover:brightness-95"
            href="/sponsor/first-ad-reward"
          >
            첫광고 리워드 신청하기
          </Link>
          <Link className="text-xs font-semibold text-text-secondary underline hover:text-primary" href="/sponsor/first-ad-reward#terms">
            조건·유의사항 보기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section aria-labelledby="first-ad-reward-title" className="border-y border-[#fed7aa] bg-[linear-gradient(120deg,#fff7ed_0%,#ffffff_58%)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-7">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#ff7a18] px-2.5 py-1 text-[11px] font-black text-white">첫 광고 1+1</span>
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#c2410c]">FIRST AD REWARD</p>
          </div>
          <h2 className="mt-2 text-lg font-bold leading-7 tracking-tight text-foreground sm:text-xl" id="first-ad-reward-title">
            첫 광고비의 100% + {formatPoints(BONUS_POINTS)}, 다음 캠페인 포인트로
          </h2>
          <p className="mt-1 text-sm leading-6 text-text-secondary">
            첫 유상 집행 {won(example.firstSpendKrw)} 이상 → <strong className="font-semibold text-foreground">{formatPoints(example.totalPoints)} 추가 지급</strong>
            <span className="text-text-muted"> · {won(big.firstSpendKrw)} → {formatPoints(big.totalPoints)} 추가 지급</span>
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Link
            className="interactive-button inline-flex min-h-11 items-center justify-center rounded-[var(--radius-button)] border border-[#f97316] bg-[#f97316] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-95"
            href="/sponsor/first-ad-reward"
          >
            첫광고 리워드 보기
          </Link>
          <Link className="text-xs font-semibold text-text-secondary underline hover:text-primary" href="/sponsor">
            광고 자리 보기
          </Link>
        </div>
      </div>
    </section>
  );
}
