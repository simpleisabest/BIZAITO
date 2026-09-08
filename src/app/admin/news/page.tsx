import { AdminNewsWorkflow, type AdminNewsRow } from "@/components/admin/admin-news-workflow";
import { requireDirectPermission } from "@/lib/admin/authorization";
import { createClient } from "@/lib/supabase/server";

export default async function AdminNewsPage() {
  await requireDirectPermission("content.moderate");
  const supabase = await createClient();
  const { data, error } = await supabase.from("news_articles")
    .select("id,headline,summary,body,category,disclosure_type,workflow_status,content_status,article_version,updated_at")
    .in("workflow_status", ["SOURCE_CHECK", "EDITOR_REVIEW", "APPROVED"])
    .order("updated_at", { ascending: true });
  return <div className="mx-auto w-full max-w-5xl space-y-5"><header className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-black tracking-[.16em] text-violet-700">NEWS · CONTENT MODERATION</p><span className="rounded-full bg-rose-50 px-3 py-2 text-xs font-black text-rose-800">HIGH-RISK EDITORIAL</span></div><h1 className="mt-5 break-words text-3xl font-black text-slate-950 sm:text-4xl">기사 검토·승인·게시</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">Reporter 작성 권한과 Editorial 검토·게시 권한은 분리됩니다. 각 action에서 content.moderate 권한과 DB 업무 상태를 RPC가 다시 검증합니다.</p></header>{error ? <section aria-labelledby="news-error" className="rounded-xl bg-red-50 p-5"><p className="text-xs font-black text-red-700">DATA UNAVAILABLE</p><h2 id="news-error" className="mt-2 font-black text-red-900">NEWS 검토 목록을 불러오지 못했습니다</h2><p className="mt-2 text-sm text-red-800">기사나 검토 건수가 0이라는 의미가 아닙니다.</p></section> : <><section className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-600"><strong className="text-slate-950">Authority boundary</strong><p>Reporter는 작성·제출 provenance이며 승인·게시 권한이 아닙니다. Admin은 Reporter provenance를 대신 만들 수 없습니다.</p></section><AdminNewsWorkflow articles={(data ?? []) as AdminNewsRow[]}/></>}</div>;
}
