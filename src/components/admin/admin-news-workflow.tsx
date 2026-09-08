"use client";

import { useActionState } from "react";
import { approveNewsArticleAction, beginNewsReviewAction, publishNewsArticleAction } from "@/app/admin/news/actions";
import type { AdminNewsActionState } from "@/app/admin/news/actions";

const initialAdminNewsActionState: AdminNewsActionState = { ok: false, message: "" };

export type AdminNewsWorkflowStatus = "SOURCE_CHECK" | "EDITOR_REVIEW" | "APPROVED";
export type AdminNewsRow = Readonly<{ id: string; headline: string; summary: string; body: string; category: string; disclosure_type: string | null; workflow_status: AdminNewsWorkflowStatus; content_status: string; article_version: number; updated_at: string }>;

function WorkflowCard({ article }: { article: AdminNewsRow }) {
  const [reviewState, reviewAction] = useActionState(beginNewsReviewAction, initialAdminNewsActionState);
  const [approveState, approveAction] = useActionState(approveNewsArticleAction, initialAdminNewsActionState);
  const [publishState, publishAction] = useActionState(publishNewsArticleAction, initialAdminNewsActionState);
  const state = publishState.message ? publishState : approveState.message ? approveState : reviewState;
  return <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><p className="text-xs font-black tracking-[.12em] text-slate-500">EDITORIAL ARTICLE</p><h2 className="mt-2 break-words text-lg font-black text-slate-950 [overflow-wrap:anywhere]">{article.headline}</h2></div><span className="w-fit shrink-0 rounded-full bg-violet-50 px-3 py-2 text-xs font-black text-violet-700">{article.workflow_status}</span></div><dl className="mt-4 grid gap-2 text-xs sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-3"><dt className="text-slate-500">Article</dt><dd className="mt-1 break-words font-black">버전 {article.article_version} · {article.category}</dd></div><div className="rounded-xl bg-slate-50 p-3"><dt className="text-slate-500">Disclosure</dt><dd className="mt-1 break-words font-black">{article.disclosure_type ?? "DATA UNAVAILABLE"}</dd></div><div className="rounded-xl bg-slate-50 p-3"><dt className="text-slate-500">Reporter provenance</dt><dd className="mt-1 font-black">DATA UNAVAILABLE</dd></div><div className="rounded-xl bg-slate-50 p-3"><dt className="text-slate-500">Content state</dt><dd className="mt-1 break-words font-black">{article.content_status}</dd></div></dl><p className="mt-4 break-words text-sm font-semibold leading-6 text-slate-700">{article.summary || "요약 DATA UNAVAILABLE"}</p><div className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700 [overflow-wrap:anywhere]">{article.body}</div>
    {article.workflow_status === "SOURCE_CHECK" && <form action={reviewAction} className="mt-4"><input type="hidden" name="articleId" value={article.id}/><button className="min-h-12 w-full rounded-xl bg-blue-700 px-4 text-sm font-black text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-300 sm:w-auto">편집 검토 시작</button></form>}
    {article.workflow_status === "EDITOR_REVIEW" && <form action={approveAction} className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]"><input name="reason" minLength={3} maxLength={1000} required aria-label="승인 근거" placeholder="승인 근거" className="min-h-12 min-w-0 rounded-xl border border-slate-300 px-3"/><input type="hidden" name="articleId" value={article.id}/><button className="min-h-12 rounded-xl bg-emerald-700 px-4 text-sm font-black text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-emerald-300">승인</button></form>}
    {article.workflow_status === "APPROVED" && <form action={publishAction} className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]"><input name="reason" minLength={3} maxLength={1000} required aria-label="게시 근거" placeholder="게시 근거" className="min-h-12 min-w-0 rounded-xl border border-slate-300 px-3 text-slate-900"/><input type="hidden" name="articleId" value={article.id}/><button className="min-h-12 rounded-xl bg-violet-700 px-4 text-sm font-black text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-violet-300">게시</button></form>}
    {state.message && <p aria-live="polite" className={`mt-3 text-sm font-bold ${state.ok ? "text-emerald-700" : "text-red-700"}`}>{state.message}</p>}
  </article>;
}

export function AdminNewsWorkflow({ articles }: { articles: AdminNewsRow[] }) {
  return <div className="space-y-4">{articles.length ? articles.map((article)=><WorkflowCard key={article.id} article={article}/>) : <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">검토할 NEWS 기사가 없습니다.</p>}</div>;
}
