"use client";

import { useActionState } from "react";
import {
  saveCleanReporterAttestationAction,
  saveNewsDisclosureAction,
  saveNewsDraftAction,
  submitNewsArticleAction,
} from "@/app/[locale]/news/write/actions";
import { CLEAN_REPORTER_POLICY_VERSION } from "@/lib/news/clean-reporter";
import { initialReporterWorkflowState } from "@/lib/news/workflow-state";
import { InlineHelp } from "@/components/help/inline-help";

type Draft = Readonly<{
  id: string;
  article_version: number;
  headline: string;
  summary: string;
  body: string;
  category: string;
  tags: string[];
  original_locale: string;
  disclosure_type: string | null;
  workflow_status: string;
}>;

function Result({ ok, message }: { ok: boolean; message: string }) {
  if (!message) return null;
  return <p aria-live="polite" className={`text-sm font-bold ${ok ? "text-emerald-700" : "text-red-700"}`}>{message}</p>;
}

function PendingButton({ children, tone = "dark" }: { children: React.ReactNode; tone?: "dark" | "violet" | "amber" }) {
  const tones = { dark: "bg-slate-950", violet: "bg-violet-700", amber: "bg-amber-700" };
  return <button type="submit" className={`min-h-11 rounded-xl px-5 text-sm font-black text-white ${tones[tone]}`}>{children}</button>;
}

export function ReporterWorkflowForm({ locale, latestDraft }: { locale: string; latestDraft: Draft | null }) {
  const draftInitial = latestDraft ? {
    ok: true,
    message: "저장된 최신 초안을 불러왔습니다.",
    articleId: latestDraft.id,
    articleVersion: latestDraft.article_version,
    workflowStatus: latestDraft.workflow_status,
    disclosureType: latestDraft.disclosure_type ?? "EDITORIAL",
  } : initialReporterWorkflowState;
  const [draftState, saveDraft] = useActionState(saveNewsDraftAction, draftInitial);
  const [disclosureState, saveDisclosure] = useActionState(saveNewsDisclosureAction, draftState);
  const [attestationState, saveAttestation] = useActionState(saveCleanReporterAttestationAction, draftState);
  const [submitState, submitArticle] = useActionState(submitNewsArticleAction, draftState);
  const articleId = draftState.articleId ?? latestDraft?.id ?? "";
  const articleVersion = draftState.articleVersion ?? latestDraft?.article_version ?? 1;
  const editable = (draftState.workflowStatus ?? latestDraft?.workflow_status ?? "REPORTER_DRAFT") === "REPORTER_DRAFT";
  const hidden = <><input type="hidden" name="articleId" value={articleId}/><input type="hidden" name="articleVersion" value={articleVersion}/><input type="hidden" name="originalLocale" value={locale}/></>;

  return <main className="mx-auto w-full max-w-5xl space-y-5 px-3 py-8 sm:px-6">
    <header><p className="text-xs font-black tracking-[.16em] text-violet-700">NEWS · REPORTER WORKFLOW</p><h1 className="mt-2 text-3xl font-black text-slate-950">기사 작성과 제출</h1><p className="mt-2 text-sm text-slate-600">기사 소유자와 기자 ID, 버전, 업무 상태는 서버에서 확인합니다.</p></header>

    <form action={saveDraft} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      {hidden}
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-black">1. 기사 초안 저장</h2><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">버전 {articleVersion} · {draftState.workflowStatus ?? latestDraft?.workflow_status ?? "NEW"}</span></div>
      <label className="block text-sm font-bold">제목<input name="headline" defaultValue={latestDraft?.headline} maxLength={240} required className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"/></label>
      <label className="block text-sm font-bold">요약<textarea name="summary" defaultValue={latestDraft?.summary} maxLength={2000} className="mt-1 min-h-24 w-full rounded-xl border border-slate-300 p-3"/></label>
      <label className="block text-sm font-bold">본문<textarea name="body" defaultValue={latestDraft?.body} required className="mt-1 min-h-72 w-full rounded-xl border border-slate-300 p-3"/></label>
      <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-bold">카테고리<input name="category" defaultValue={latestDraft?.category ?? "NEWS"} maxLength={80} required className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"/></label><label className="text-sm font-bold">태그<input name="tags" defaultValue={latestDraft?.tags.join(", ")} className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"/></label></div>
      <label className="block text-sm font-bold">콘텐츠 공개 유형<select name="disclosureType" defaultValue={latestDraft?.disclosure_type ?? "EDITORIAL"} className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"><option value="EDITORIAL">EDITORIAL</option><option value="SPONSORED">SPONSORED</option><option value="PRESS_RELEASE">PRESS RELEASE</option><option value="PARTNER_CONTENT">PARTNER CONTENT</option></select></label>
      <p className="text-xs text-amber-800">본문·제목·요약·분류·태그·언어·공개 유형 변경은 기사 버전을 증가시키고 기존 확인을 STALE 처리합니다.</p>
      <button disabled={!editable} type="submit" className="min-h-11 rounded-xl bg-slate-950 px-5 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-40">{editable ? "초안 저장" : "제출된 기사는 편집할 수 없음"}</button><Result {...draftState}/>
    </form>

    <form action={saveDisclosure} className="space-y-4 rounded-3xl border border-blue-200 bg-blue-50/40 p-5 sm:p-7">
      {hidden}<input type="hidden" name="disclosureType" value={draftState.disclosureType ?? latestDraft?.disclosure_type ?? "EDITORIAL"}/>
      <div className="flex items-center"><h2 className="text-xl font-black">2. 이해관계 공개 저장</h2><InlineHelp slug="reporter-workflow" label="Disclosure">보상·상업 관계·보도자료·제휴 링크처럼 독자가 알아야 할 이해관계를 정확히 공개합니다.</InlineHelp></div>
      <div className="grid gap-3 sm:grid-cols-2">{[["compensationReceived","보상 수령"],["commercialRelationship","상업적 관계"],["pressMaterialReceived","보도자료 수령"],["affiliateLinkPresent","제휴 링크 포함"]].map(([name,label])=><label key={name} className="flex min-h-11 items-center gap-2 rounded-xl bg-white px-3 text-sm font-bold"><input type="checkbox" name={name}/>{label}</label>)}</div>
      <label className="block text-sm font-bold">보상 유형(해당 시)<input name="compensationType" maxLength={120} className="mt-1 h-11 w-full rounded-xl border border-blue-200 bg-white px-3"/></label>
      <PendingButton tone="violet">공개 저장</PendingButton><Result {...disclosureState}/>
    </form>

    <form action={saveAttestation} className="space-y-4 rounded-3xl border border-amber-200 bg-amber-50 p-5 sm:p-7">
      {hidden}<div className="flex items-center"><h2 className="text-xl font-black">3. Clean Reporter 확인</h2><InlineHelp slug="reporter-workflow" label="Clean Reporter">현재 기사 버전의 공개·사실·출처·저작권·편집 정책 준수를 확인하는 절차입니다.</InlineHelp></div><p className="text-sm text-amber-900">정책 {CLEAN_REPORTER_POLICY_VERSION} · 기사 {articleId || "미저장"} · 버전 {articleVersion}</p>
      {[ ["commercialDisclosureConfirmed","이해관계를 정확히 공개했습니다."],["factAccuracyConfirmed","사실과 수치를 확인했습니다."],["sourceAccuracyConfirmed","출처와 인용을 확인했습니다."],["copyrightConfirmed","저작권과 복제 금지 정책을 준수했습니다."],["editorialPolicyConfirmed","편집 정책을 준수했습니다."]].map(([name,label])=><label key={name} className="flex items-start gap-2 text-sm font-bold"><input type="checkbox" name={name} required className="mt-1"/>{label}</label>)}
      <PendingButton tone="amber">확인 저장</PendingButton><Result {...attestationState}/>
    </form>

    <form action={submitArticle} className="space-y-3 rounded-3xl bg-slate-950 p-5 text-white sm:p-7">{hidden}<h2 className="text-xl font-black">4. 검토 제출</h2><p className="text-sm text-slate-300">현재 버전의 공개와 Clean Reporter 확인이 모두 있어야 SOURCE_CHECK로 이동합니다.</p><PendingButton tone="violet">기사 제출</PendingButton><Result {...submitState}/></form>
  </main>;
}
