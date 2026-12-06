"use client";

import { useMemo, useState } from "react";

import {
  BONUS_POINTS,
  formatPoints,
  MIN_QUALIFYING_SPEND_KRW,
  quoteFirstAdReward,
  REWARD_EXAMPLES,
  REWARD_RATE_PERCENT,
  won,
} from "@/lib/sponsor/reward";

/**
 * "내 첫 광고라면 얼마가 돌아오나" 계산기.
 *
 * 숫자는 lib/sponsor/reward.ts 한 곳에서만 계산한다. 화면·약관·메일이 같은 값을 쓰기 위해서다.
 */
const PRESETS = [100_000, 300_000, 1_000_000] as const;

export function FirstAdRewardCalculator() {
  const [input, setInput] = useState("100000");

  const spend = useMemo(() => {
    const parsed = Number(input.replace(/[^0-9]/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }, [input]);

  const quote = useMemo(() => quoteFirstAdReward(spend), [spend]);

  return (
    <div className="rounded-[var(--radius-card)] border border-[#fed7aa] bg-[linear-gradient(160deg,#fff7ed_0%,#ffffff_60%)] p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-[0.16em] text-[#c2410c]">REWARD CALCULATOR</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            내 첫 광고라면 얼마가 쌓일까요?
          </h2>
        </div>
        <p className="text-xs text-text-muted">1P = 1원 · 부가세 제외</p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] sm:items-center">
        <div className="min-w-0">
          <label className="grid gap-1.5 text-sm">
            <span className="font-semibold text-foreground">첫 유상 광고 집행 금액</span>
            <span className="flex items-center gap-2 rounded-[var(--radius-button)] border border-border bg-surface px-3 py-2">
              <input
                aria-label="첫 유상 광고 집행 금액(원)"
                className="min-w-0 flex-1 bg-transparent text-base font-bold tabular-nums text-foreground outline-none"
                inputMode="numeric"
                onChange={(event) => setInput(event.target.value.replace(/[^0-9]/g, "").slice(0, 10))}
                placeholder="100000"
                value={input}
              />
              <span className="shrink-0 text-sm font-semibold text-text-muted">원</span>
            </span>
          </label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  spend === preset
                    ? "border-[#f97316] bg-[#f97316] text-white"
                    : "border-border bg-surface text-text-secondary hover:border-[#fdba74] hover:text-[#c2410c]"
                }`}
                key={preset}
                onClick={() => setInput(String(preset))}
                type="button"
              >
                {won(preset)}
              </button>
            ))}
          </div>
        </div>

        <div aria-live="polite" className="min-w-0 rounded-[var(--radius-lg)] border border-border bg-surface p-4">
          {quote.eligible ? (
            <>
              <p className="text-xs font-semibold text-text-secondary">추가로 지급되는 무상 포인트</p>
              <p className="mt-1 text-3xl font-black tabular-nums tracking-tight text-[#c2410c]">
                {formatPoints(quote.totalPoints)}
              </p>
              <p className="mt-1 text-xs text-text-muted">
                {REWARD_RATE_PERCENT}% 리워드 {formatPoints(quote.basePoints)} + 보너스 {formatPoints(BONUS_POINTS)}
              </p>
              <p className="mt-3 border-t border-border pt-3 text-sm font-semibold text-foreground">
                총 {won(quote.usableTotalKrw)} 규모 광고 가능
              </p>
              <p className="mt-1 text-xs leading-5 text-text-secondary">
                결제한 {won(quote.firstSpendKrw)}은 이번 광고에 쓰이고, 포인트는 다음 캠페인에서 따로 쓸 수 있습니다.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-foreground">
                {won(MIN_QUALIFYING_SPEND_KRW)} 이상부터 리워드가 시작됩니다
              </p>
              <p className="mt-1 text-xs leading-5 text-text-secondary">
                금액을 {won(MIN_QUALIFYING_SPEND_KRW)} 이상으로 올리면 100% 리워드와 보너스 30만 포인트가 함께 쌓입니다.
              </p>
              <p className="mt-2 text-xs font-semibold text-[#c2410c]">{quote.message}</p>
            </>
          )}
        </div>
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-3">
        {REWARD_EXAMPLES.map((example) => {
          const row = quoteFirstAdReward(example.firstSpendKrw);
          return (
            <li className="rounded-xl border border-border bg-surface px-3 py-2.5" key={example.firstSpendKrw}>
              <p className="text-[11px] font-bold text-text-muted">{example.label} 이용 시</p>
              <p className="mt-0.5 text-sm font-bold text-foreground">
                {formatPoints(row.totalPoints)} 추가 지급
              </p>
              <p className="text-[11px] text-text-secondary">총 {won(row.usableTotalKrw)} 규모</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
