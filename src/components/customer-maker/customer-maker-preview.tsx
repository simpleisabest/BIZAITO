"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { createCustomerMakerPlan, customerMakerQuestions, type CustomerMakerAnswer } from "@/lib/customer-maker/plan";

const emptyAnswers: CustomerMakerAnswer = { business: "", region: "", customer: "", offer: "", goal: "" };
const capabilityLinks = [["타깃 DATA 살펴보기","/data"],["블로그 초안 준비","/ko/news/blog"],["홍보 계획 보기","/my/marketing"],["Landing 도구 찾기","/tools"],["CRM 시작점 보기","/my/customers"],["성과 분석 준비","/business"]] as const;

export function CustomerMakerPreview() {
  const [answers, setAnswers] = useState<CustomerMakerAnswer>(emptyAnswers);
  const [step, setStep] = useState(0);
  const complete = step >= customerMakerQuestions.length;
  const plan = useMemo(() => complete ? createCustomerMakerPlan(answers) : null, [answers, complete]);
  const question = customerMakerQuestions[Math.min(step, customerMakerQuestions.length - 1)];
  const answered = Object.values(answers).filter((value) => value.trim()).length;

  function continueFlow() { if (question && answers[question.id].trim()) setStep((value) => Math.min(value + 1, customerMakerQuestions.length)); }

  return <main className="min-h-dvh bg-neutral-50 px-4 py-6 text-neutral-950 sm:px-6 sm:py-10">
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="rounded-3xl border border-neutral-200 bg-white p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold tracking-[.15em] text-neutral-500">CUSTOMER MAKER · FREE LOCAL PREVIEW</p><span className="rounded-full bg-neutral-100 px-3 py-2 text-[10px] font-semibold text-neutral-600">NO OUTCOME GUARANTEE</span></div>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">고객을 만들고 싶으세요?</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-neutral-600">목표를 알려주시면 고객 계획과 첫 행동을 순서대로 정리합니다.</p>
      </header>

      {!complete ? <section aria-labelledby="maker-question" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex items-center justify-between gap-3"><p className="text-xs font-semibold text-neutral-700">질문 {step + 1} / {customerMakerQuestions.length}</p><p className="text-xs font-medium text-neutral-500">응답 완료 {answered}개</p></div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-100" role="progressbar" aria-valuemin={0} aria-valuemax={5} aria-valuenow={answered} aria-label="실제 응답 진행"><div className="h-full rounded-full bg-neutral-950 transition-all" style={{width:`${answered / 5 * 100}%`}} /></div>
        <h2 id="maker-question" className="mt-7 text-2xl font-semibold sm:text-3xl">{question.label}</h2>
        <label className="mt-5 block"><span className="sr-only">{question.label}</span><input autoFocus value={answers[question.id]} onChange={(event)=>setAnswers((current)=>({...current,[question.id]:event.target.value}))} onKeyDown={(event)=>{if(event.key==="Enter")continueFlow();}} placeholder={question.placeholder} className="min-h-[56px] w-full rounded-xl border border-neutral-300 px-4 text-base font-medium outline-none focus:border-neutral-950 focus:ring-2 focus:ring-neutral-200" /></label>
        <div className="mt-6 flex gap-3">{step>0?<button type="button" onClick={()=>setStep((value)=>value-1)} className="min-h-[48px] rounded-xl border border-slate-300 px-5 text-sm font-black">Back</button>:null}<button type="button" disabled={!answers[question.id].trim()} onClick={continueFlow} className="min-h-[48px] flex-1 rounded-xl bg-slate-950 px-5 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-35">{step===4?"무료 계획 보기":"Continue"}</button></div>
        <p className="mt-5 text-xs leading-5 text-slate-500">필요한 사업 맥락만 묻습니다. 이름·전화번호·이메일·금융정보는 요구하지 않습니다.</p>
      </section> : plan ? <>
        <section aria-labelledby="plan-title" className="rounded-3xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-8"><p className="text-xs font-black tracking-wider text-emerald-700">PLAN · RECOMMENDED, NOT FACT</p><h2 id="plan-title" className="mt-2 text-3xl font-black">고객 획득 계획</h2><p className="mt-3 text-sm leading-6 text-slate-600">입력한 목표: <strong>{answers.goal}</strong></p><dl className="mt-6 grid gap-3 sm:grid-cols-2">{Object.entries({TARGET:plan.target,OFFER:plan.offer,CHANNEL:plan.channel,CONTENT:plan.content,CTA:plan.cta,LANDING:plan.landing,"LEAD CAPTURE":plan.leadCapture,"FOLLOW-UP":plan.followUp}).map(([label,value])=><div key={label} className="rounded-2xl bg-slate-50 p-4"><dt className="text-[10px] font-black tracking-wider text-blue-700">{label}</dt><dd className="mt-2 text-sm font-bold leading-6">{value}</dd></div>)}</dl></section>

        <section aria-labelledby="board-title" className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-black text-violet-700">CUSTOMER MAKER BOARD</p><h2 id="board-title" className="mt-2 text-2xl font-black">고객 만들기</h2></div><span className="text-xs font-black text-slate-500">실제 입력 완료 기준</span></div><p className="mt-3 text-sm text-slate-600">이번 목표 · {answers.goal}</p><ol className="mt-5 grid gap-2">{[["고객 정의","완료"],["제안 만들기","완료"],["콘텐츠 준비","미완료"],["Landing","미완료"],["상담폼","미완료"],["배포","미완료"],["Follow-up","미완료"]].map(([name,status])=><li key={name} className="flex min-h-[48px] items-center justify-between rounded-xl bg-slate-50 px-4 text-sm"><strong>{name}</strong><span className={`font-black ${status==="완료"?"text-emerald-700":"text-slate-400"}`}>{status}</span></li>)}</ol></section>

        <section aria-labelledby="execution-title"><h2 id="execution-title" className="text-2xl font-black">계획만 볼까요, BIZAITO와 실행해볼까요?</h2><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{capabilityLinks.map(([label,href],index)=><Link key={label} href={href} className="flex min-h-[64px] items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-sm font-black shadow-sm"><span>{label}</span><span className="text-blue-700">{index===0?"첫 작업 시작":"→"}</span></Link>)}</div></section>

        <section className="grid gap-4 lg:grid-cols-2"><article className="rounded-2xl border border-blue-200 bg-blue-50 p-5"><h2 className="font-black">진행상황을 저장할까요?</h2><p className="mt-2 text-xs leading-5 text-slate-600">무료 계획은 지금 확인할 수 있습니다. 계정 저장은 다음 작업을 이어갈 때만 필요합니다.</p><Link href="/signup?intent=customer-maker-save" className="mt-4 inline-flex min-h-[48px] items-center rounded-xl bg-blue-700 px-5 text-sm font-black text-white">이 계획을 저장하고 이어가기</Link></article><article className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-black">전문가와 같이 해볼까요?</h2><p className="mt-2 text-xs leading-5 text-slate-600">실제 Consultant 배정 Backend는 아직 없습니다. 가짜 담당자를 연결하지 않습니다.</p><div className="mt-4 flex flex-wrap gap-2"><Link href="/pro" className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-300 px-4 text-sm font-black">전문가 Discovery</Link></div></article></section>
      </> : null}
    </div>
  </main>;
}
