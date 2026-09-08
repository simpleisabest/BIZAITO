"use client";

import Link from "next/link";
import { useState } from "react";
import { BizaitoWordmark } from "@/components/brand/bizaito-wordmark";

const groups = {
  FIND: { label: "고객을 찾는다", tone: "blue", steps: [[1, "상품/서비스", "판매할 가치를 명확히 합니다.", "MARKET"], [2, "시장·경쟁 분석", "어디에서 경쟁할지 이해합니다.", "DATA"], [3, "타깃 고객 정의", "누구의 문제를 풀지 정합니다.", "DATA"], [4, "콘텐츠 제작", "고객이 이해할 설명을 만듭니다.", "PROJECTS"]] },
  CONVERT: { label: "고객으로 만든다", tone: "violet", steps: [[5, "NEWS·검색·SNS 유입", "신뢰 가능한 정보로 발견됩니다.", "NEWS"], [6, "랜딩페이지·CTA", "다음 행동을 하나로 분명히 합니다.", "FUNNEL"], [7, "LEAD 수집", "자발적으로 남긴 관심을 기록합니다.", "AI SALES"], [8, "고객 DATA", "출처와 목적을 지켜 자산화합니다.", "DATA"]] },
  SELL: { label: "매출을 만든다", tone: "orange", steps: [[9, "CRM", "고객 상태와 다음 행동을 관리합니다.", "CRM"], [10, "상담·Follow-up", "필요한 순간에 후속 행동을 이어갑니다.", "CALENDAR"], [11, "판매·결제", "조건을 투명하게 제시하고 거래합니다.", "MARKET"], [12, "정산·수익분배", "귀속과 상태를 명확히 확인합니다.", "SETTLEMENT"]] },
  GROW: { label: "다시 성장한다", tone: "emerald", steps: [[13, "재구매", "사용 경험을 다음 가치로 연결합니다.", "CRM"], [14, "추천", "직접 추천과 성과를 투명하게 기록합니다.", "REFERRAL"], [15, "충성고객", "관계와 활동이 지속되는 기반을 만듭니다.", "MY BIZAITO"], [16, "새로운 고객 유입", "고객의 경험이 다시 발견으로 이어집니다.", "FUNNEL"]] },
} as const;

type Group = keyof typeof groups;
const tones = { blue: "bg-blue-50 text-blue-700", violet: "bg-violet-50 text-violet-700", orange: "bg-orange-50 text-orange-700", emerald: "bg-emerald-50 text-emerald-700" } as const;

export function SellerOs() {
  const [active, setActive] = useState<"ALL" | Group>("ALL");
  const visible = (Object.entries(groups) as [Group, (typeof groups)[Group]][]).filter(([key]) => active === "ALL" || key === active);
  return <section id="seller-os" aria-labelledby="seller-os-title" className="scroll-mt-20 bg-slate-950 py-16 text-white sm:py-20"><div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"><div className="max-w-3xl"><div className="flex items-center gap-2"><BizaitoWordmark size="sm" variant="dark" /><span className="text-xs font-black tracking-[.2em] text-slate-200">SELLER OS</span></div><h2 id="seller-os-title" className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">고객을 찾고, 판매하고, 다시 성장하는 하나의 흐름</h2><p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">도구를 나열하지 않고 비즈니스가 실제로 움직이는 순서로 연결합니다.</p></div><div role="tablist" aria-label="Seller OS 영역" className="mt-8 flex gap-2 overflow-x-auto pb-2">{(["ALL", "FIND", "CONVERT", "SELL", "GROW"] as const).map((key) => <button key={key} role="tab" aria-selected={active === key} onClick={() => setActive(key)} className={`min-h-12 shrink-0 rounded-xl px-4 text-sm font-black ${active === key ? "bg-white text-slate-950" : "border border-white/20 text-slate-300"}`}>{key === "ALL" ? "전체 흐름" : key}</button>)}</div><div className="mt-6 grid gap-5 xl:grid-cols-4">{visible.map(([key, group]) => <section key={key} className="rounded-3xl border border-white/10 bg-white/[.06] p-4 sm:p-5"><div className="flex items-center justify-between"><h3 className="text-lg font-black">{key}</h3><span className="text-xs font-bold text-slate-400">{group.label}</span></div><ol className="mt-4 space-y-3">{group.steps.map(([number, title, description, feature]) => <li key={number} className="rounded-2xl bg-white p-4 text-slate-950"><div className="flex items-start gap-3"><span className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-black ${tones[group.tone]}`}>{number}</span><div><h4 className="font-black">{title}</h4><p className="mt-1 text-xs leading-5 text-slate-600">{description}</p><div className="mt-3 flex flex-wrap items-center gap-2"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-black text-slate-600">{feature}</span><Link href="/ko/help/getting-started" className="inline-flex min-h-11 items-center text-xs font-black text-blue-700">HELP →</Link></div></div></div></li>)}</ol></section>)}</div></div></section>;
}
