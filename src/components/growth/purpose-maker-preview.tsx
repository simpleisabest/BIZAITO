"use client";

import Link from "next/link";
import { useState } from "react";

const products = {
  market: {
    eyebrow: "MARKET MAKER · LOCAL PREVIEW", title: "상품은 있는데 판로가 필요하세요?", description: "상품과 고객, 우선할 판매 채널을 차례로 정리해 보세요.",
    questions: ["어떤 상품이나 서비스를 판매하세요?", "누가 가장 필요로 하나요?", "현재 판매 중인 채널이 있나요?", "어떤 판로를 우선 찾고 싶나요?"],
    stages: ["PRODUCT", "TARGET", "CHANNEL DISCOVERY", "CONTENT", "SALES PAGE", "MARKETING", "LEAD / ORDER", "DATA"],
    links: [["BIZAITO Market", "/market", "PREVIEW"], ["비즈니스 시작점", "/business", "COMING SOON"], ["전문가 찾기", "/pro", "PREVIEW"], ["웹사이트 · 랜딩", "/tools", "COMING SOON"], ["Blog", "/ko/news/blog", "PREVIEW"], ["Marketing", "/my/marketing", "MEMBER"], ["Open Marketplace", "/market", "DISCOVERY"], ["Education", "/academy", "PREVIEW"]],
    warning: "외부 거래를 자동 거래로 분류하지 않으며 실제 주문·수수료·정산은 실행하지 않습니다.",
  },
  opportunity: {
    eyebrow: "OPPORTUNITY MAKER · LOCAL PREVIEW", title: "기술이나 능력은 있는데 일거리가 필요하세요?", description: "내가 할 수 있는 일과 원하는 기회를 정리하고, 확인 가능한 시작점을 찾아보세요.",
    questions: ["어떤 기술이나 경험이 있나요?", "어떤 형태의 일거리를 원하세요?", "가능한 지역이나 방식은 무엇인가요?", "지금 보여줄 수 있는 결과물이 있나요?"],
    stages: ["CAPABILITY", "ROLE CONTEXT", "OPPORTUNITY TYPE", "EVIDENCE", "DISCOVERY", "CONTACT", "PROGRESS", "NEXT ACTION"],
    links: [["Project", "/projects", "PREVIEW"], ["Consulting", "/pro", "DISCOVERY"], ["Education", "/academy", "PREVIEW"], ["Production", "/projects", "PREVIEW"], ["Collaboration", "/organizations", "PREVIEW"], ["Sales Opportunity", "/market", "PREVIEW"]],
    warning: "확인되지 않은 일거리나 담당자를 만들지 않습니다. 실제 배정과 계약은 별도 확인이 필요합니다.",
  },
} as const;

export function PurposeMakerPreview({ kind }: { kind: keyof typeof products }) {
  const product = products[kind];
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(product.questions.length).fill(""));
  const complete = step === product.questions.length;
  const answer = answers[Math.min(step, product.questions.length - 1)] ?? "";
  return <main className="min-h-dvh bg-neutral-50 px-4 py-6 text-neutral-950 sm:px-6 sm:py-10"><div className="mx-auto max-w-5xl space-y-6">
    <header className="rounded-3xl border border-neutral-200 bg-white p-5 sm:p-8"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold tracking-[.15em] text-neutral-500">{product.eyebrow}</p><span className="rounded-full bg-neutral-100 px-3 py-2 text-[10px] font-semibold text-neutral-600">NO TRANSACTION · NO GUARANTEE</span></div><h1 className="mt-5 break-keep text-3xl font-semibold tracking-tight sm:text-4xl">{product.title}</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-neutral-600">{product.description} 결과·판매·기회는 보장하지 않습니다.</p></header>
    {!complete ? <section className="rounded-3xl border border-neutral-200 bg-white p-5 sm:p-8" aria-labelledby="maker-question"><div className="flex justify-between text-xs font-medium text-neutral-500"><span>질문 {step + 1} / {product.questions.length}</span><span>답변 {answers.filter(Boolean).length}개</span></div><h2 id="maker-question" className="mt-7 text-2xl font-semibold">{product.questions[step]}</h2><label className="mt-5 block"><span className="sr-only">{product.questions[step]}</span><input autoFocus value={answer} onChange={(event) => setAnswers((current) => current.map((value, index) => index === step ? event.target.value : value))} className="min-h-14 w-full rounded-2xl border border-neutral-300 px-4 text-base outline-none transition focus:border-neutral-700 focus:ring-4 focus:ring-neutral-100" placeholder="짧게 말씀해 주세요" /></label><div className="mt-6 flex gap-2">{step > 0 && <button type="button" onClick={() => setStep((value) => value - 1)} className="min-h-12 rounded-xl border border-neutral-300 px-5 text-sm font-semibold">이전</button>}<button type="button" disabled={!answer.trim()} onClick={() => setStep((value) => value + 1)} className="min-h-12 flex-1 rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white disabled:opacity-35">{step === product.questions.length - 1 ? "다음 행동 보기" : "계속"}</button></div></section> : <>
      <section className="rounded-3xl border border-neutral-200 bg-white p-5 sm:p-8"><p className="text-xs font-semibold text-neutral-500">추천 경로 · 아직 실행되지 않음</p><h2 className="mt-2 text-2xl font-semibold">다음 행동</h2><ol className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{product.stages.map((stage, index) => <li key={stage} className="rounded-2xl bg-neutral-50 p-4"><span className="text-[10px] font-semibold text-neutral-500">{String(index + 1).padStart(2, "0")}</span><strong className="mt-2 block text-sm">{stage}</strong><span className="mt-2 block text-[10px] text-neutral-400">미실행</span></li>)}</ol></section>
      <section><h2 className="text-2xl font-semibold">현재 연결 가능한 시작점</h2><div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">{product.links.map(([label, href, status]) => <Link key={label} href={href} className="flex min-h-[72px] flex-col items-start justify-center gap-2 rounded-2xl border border-neutral-200 bg-white p-4 text-sm font-semibold"><span>{label}</span><span className="text-[10px] tracking-wide text-neutral-500">{status}</span></Link>)}</div></section>
      <p className="rounded-2xl border border-neutral-200 bg-neutral-100 p-5 text-sm font-medium leading-6 text-neutral-700">{product.warning}</p>
    </>}
  </div></main>;
}
