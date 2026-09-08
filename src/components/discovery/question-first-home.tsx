"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { capabilities, capabilityPurposeLabels, searchCapabilities, type CapabilityPurpose } from "@/config/capabilities";
import { capabilityQuestionGroups, primaryHomeQuestionGroups } from "@/config/capability-questions";
import { createClient } from "@/lib/supabase/client";
import { VoiceInputButton } from "@/components/voice/voice-input-button";

const purposeOrder: CapabilityPurpose[] = ["recommended", "customers", "promotion", "create", "sell", "learn", "analyze", "more"];

export function QuestionFirstHome({ isAuthenticated }: { isAuthenticated: boolean }) {
  const supabase = useMemo(() => createClient(), []);
  const [hasValidSession, setHasValidSession] = useState(isAuthenticated);
  const [query, setQuery] = useState("");
  const [questionOpen, setQuestionOpen] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState<(typeof capabilityQuestionGroups)[number]["id"] | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [purpose, setPurpose] = useState<CapabilityPurpose>("recommended");
  const results = useMemo(() => query.trim() ? searchCapabilities(query).slice(0, 6) : showAll ? searchCapabilities("", purpose).slice(0, 8) : [], [query, purpose, showAll]);
  const group = capabilityQuestionGroups.find((item) => item.id === selectedGroup);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) setHasValidSession(Boolean(data.user)); });
    const { data } = supabase.auth.onAuthStateChange(() => {
      queueMicrotask(() => { void supabase.auth.getUser().then(({ data: userData }) => setHasValidSession(Boolean(userData.user))); });
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [supabase]);

  return (
    <section aria-labelledby="question-first-title" className="flex min-h-[calc(100dvh-3.5rem)] items-center bg-white px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto w-full max-w-4xl text-center">
        <div className="relative mx-auto h-12 w-48 max-w-full overflow-hidden sm:h-14 sm:w-56">
          <Image src="/bizaito-logo-transparent.png" alt="BIZAITO" width={1300} height={479} priority className="absolute inset-x-0 top-0 h-auto w-full" />
        </div>
        <p className="mt-5 text-sm font-semibold tracking-[0.08em] text-neutral-500">From AI to Business</p>
        <h1 id="question-first-title" className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-5xl">AI를 비즈니스로</h1>
        <p className="sr-only">무엇을 도와드릴까요? 하고 싶은 일을 말씀해 주세요. 원하는 일을 글이나 음성으로 알려주세요.</p>
        <div className="relative mx-auto mt-8 max-w-3xl text-left">
          <label><span className="sr-only">하고 싶은 일 입력</span><input value={query} onFocus={() => { setQuestionOpen(true); setShowAll(false); }} onChange={(event) => { setQuery(event.target.value); setSelectedGroup(null); setQuestionOpen(true); }} placeholder="무엇을 하고 싶으세요?" className="min-h-14 w-full rounded-xl border border-neutral-300 bg-white pl-5 pr-16 text-base font-medium text-neutral-950 shadow-sm outline-none placeholder:font-normal placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-200 sm:min-h-16 sm:pl-6 sm:pr-20 sm:text-lg" /></label>
          <VoiceInputButton onTranscript={(transcript) => { setQuery(transcript); setSelectedGroup(null); setQuestionOpen(true); setShowAll(false); }} />
        </div>
        <p className="mt-3 text-xs text-neutral-500">www.bizaito.com</p>
        {query.trim() ? <DiscoveryResults results={results} /> : group ? <div className="mx-auto mt-6 max-w-3xl text-left"><button type="button" onClick={() => setSelectedGroup(null)} className="min-h-11 text-sm font-semibold text-neutral-600">← 처음 질문으로</button><h2 className="mt-2 text-xl font-semibold text-neutral-950 sm:text-2xl">{group.question}</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{group.followUps.map((item) => { const capability = capabilities.find((entry) => entry.id === item.capabilityId); if (!capability) return null; return capability.comingSoon ? <div key={item.label} aria-disabled="true" className="flex min-h-14 cursor-not-allowed items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-100 p-4 text-sm font-semibold text-neutral-500"><span>{item.label}</span><Status availability={capability.availability} /></div> : <Link key={item.label} href={capability.route} className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-4 text-sm font-semibold text-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500"><span>{item.label}</span><Status availability={capability.availability} /></Link>; })}</div></div> : questionOpen ? <div aria-label="도움 질문" className="mx-auto mt-7 grid max-w-3xl gap-3 text-left sm:grid-cols-2">{primaryHomeQuestionGroups.map((item) => <button key={item.id} type="button" onClick={() => setSelectedGroup(item.id)} className="min-h-14 rounded-xl border border-neutral-200 bg-white px-5 py-4 text-left text-sm font-semibold leading-6 text-neutral-800 transition hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500">{item.question}</button>)}</div> : null}
        <div className="mx-auto mt-7 max-w-3xl border-t border-slate-200 pt-5"><button type="button" aria-expanded={showAll} onClick={() => { setShowAll((value) => !value); setQuestionOpen(false); setSelectedGroup(null); setQuery(""); }} className="min-h-11 rounded-full px-4 text-sm font-black text-slate-600 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">전체 기능 보기 {showAll ? "접기" : "열기"}</button>{showAll ? <div className="mt-4 text-left"><div role="tablist" aria-label="전체 기능 목적" className="flex gap-2 overflow-x-auto pb-2">{purposeOrder.map((item) => <button key={item} role="tab" aria-selected={purpose === item} onClick={() => setPurpose(item)} className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-black ${purpose === item ? "border-blue-700 bg-blue-700 text-white" : "border-slate-200 bg-white text-slate-600"}`}>{capabilityPurposeLabels[item]}</button>)}</div><DiscoveryResults results={results} /></div> : null}</div>
        <p className="sr-only">저장·발행·개인 기록이 필요한 순간에만 계정을 안내하며 PREVIEW는 실제 실행을 뜻하지 않습니다.</p>
        {!hasValidSession ? <nav aria-label="회원 시작" className="mt-8 flex min-h-11 items-center justify-center gap-2 text-sm text-slate-500"><Link href="/login" className="inline-flex min-h-11 items-center px-2 font-semibold hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">로그인</Link><span aria-hidden="true">·</span><Link href="/signup" className="inline-flex min-h-11 items-center px-2 font-semibold hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">무료 회원가입</Link></nav> : null}
      </div>
    </section>
  );
}

function DiscoveryResults({ results }: { results: readonly (typeof capabilities)[number][] }) {
  return <div><p role="status" aria-live="polite" className="mt-4 text-xs font-bold text-slate-500">찾은 시작점 {results.length}개</p>{results.length ? <ul className="mt-3 grid gap-3 sm:grid-cols-2">{results.map((item) => <li key={item.id}>{item.comingSoon ? <div aria-disabled="true" className="flex min-h-20 cursor-not-allowed items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-100 p-4 text-left"><span><strong className="block text-sm text-slate-700">{item.displayName}</strong><span className="mt-1 block text-xs leading-5 text-slate-500">{item.recommendedActions[0]}</span></span><Status availability={item.availability} /></div> : <Link href={item.route} className="flex min-h-20 items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"><span><strong className="block text-sm text-slate-950">{item.displayName}</strong><span className="mt-1 block text-xs leading-5 text-slate-500">{item.recommendedActions[0]}</span></span><Status availability={item.availability} /></Link>}</li>)}</ul> : <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center"><p className="font-black text-slate-800">일치하는 시작점을 찾지 못했습니다.</p><Link href="/help" className="mt-3 inline-flex min-h-11 items-center text-sm font-black text-blue-700">HELP에서 필요한 기능 알려주기 →</Link></div>}</div>;
}

function Status({ availability }: { availability: (typeof capabilities)[number]["availability"] }) {
  return <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-black ${availability === "available" ? "bg-emerald-50 text-emerald-700" : availability === "preview" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}>{availability === "available" ? "이용 가능" : availability === "preview" ? "PREVIEW" : "COMING SOON"}</span>;
}
