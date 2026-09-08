"use client";

import { useState } from "react";
import { creatorStrategies, previewCreatorPartnerStrategy, type CreatorRate } from "@/lib/marketplace/revenue-policy";

const priceWon = 100_000;

export function CreatorRateStrategy() {
  const [rate, setRate] = useState<CreatorRate>(50);
  const preview = previewCreatorPartnerStrategy(priceWon, rate);
  const creator = preview.allocations.find((item) => item.revenueType === "CREATOR");
  const partner = preview.allocations.find((item) => item.revenueType === "PARTNER");
  const formatWon = (value: number) => `${value.toLocaleString("ko-KR")}원`;
  return <section aria-labelledby="creator-rate-title" className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7"><p className="text-xs font-black tracking-[0.16em] text-violet-700">CREATOR STRATEGY</p><h2 id="creator-rate-title" className="mt-2 text-2xl font-black tracking-tight">판매 전략을 선택하세요.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">많이 남길 것인가, 판매 파트너에게 더 많은 인센티브를 제공하여 판매량을 확대할 것인가를 선택하세요.</p><div className="mt-5 grid min-w-0 grid-cols-2 gap-3 lg:grid-cols-4">{creatorStrategies.map((strategy) => { const selected = strategy.rate === rate; return <button key={strategy.rate} type="button" aria-pressed={selected} onClick={() => setRate(strategy.rate)} className={`min-h-28 min-w-0 rounded-2xl border p-4 text-left transition ${selected ? "border-violet-600 bg-violet-50 ring-2 ring-violet-100" : "border-slate-200 bg-white hover:border-violet-300"}`}><span className="block text-sm font-black text-slate-900">{strategy.label}</span><strong className="mt-1 block text-3xl font-black text-violet-700">{strategy.rate}%</strong><span className="mt-2 block text-xs leading-5 text-slate-500">{strategy.description}</span></button>; })}</div><div aria-live="polite" className="mt-5 rounded-2xl bg-slate-950 p-5 text-white"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold text-slate-400">판매가</p><strong className="text-xl">{formatWon(priceWon)}</strong></div><span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-black text-emerald-300">TOTAL {preview.totalBasisPoints / 100}%</span></div><div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-slate-300">제작자 예상 귀속</p><strong className="mt-1 block text-lg">{formatWon(creator?.amountWon ?? 0)}</strong></div><div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-slate-300">Partner 예상 수익</p><strong className="mt-1 block text-lg">{formatWon(partner?.amountWon ?? 0)}</strong></div></div><p className="mt-4 text-xs leading-5 text-slate-400">세금·환불·결제비용·기타 정책은 아직 포함되지 않은 foundation 예시입니다. 저장·판매·정산은 비활성입니다.</p></div></section>;
}
