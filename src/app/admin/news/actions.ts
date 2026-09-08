"use server";

import { revalidatePath } from "next/cache";
import { requireDirectPermission } from "@/lib/admin/authorization";
import { createClient } from "@/lib/supabase/server";
import { parseReason, parseUuid } from "@/lib/news/workflow-input";

export type AdminNewsActionState = Readonly<{ ok: boolean; message: string }>;

async function runModerationRpc(
  rpc: "news_begin_review" | "news_approve_article" | "news_publish_article",
  formData: FormData,
): Promise<AdminNewsActionState> {
  await requireDirectPermission("content.moderate");
  const articleId = parseUuid(formData.get("articleId"));
  if (!articleId) return { ok: false, message: "기사 ID가 올바르지 않습니다." };
  const args: Record<string, string> = { article_id_value: articleId };
  if (rpc !== "news_begin_review") {
    const reason = parseReason(formData);
    if (!reason) return { ok: false, message: "3자 이상의 검토 사유가 필요합니다." };
    args.reason_value = reason;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc(rpc, args);
  if (error) return { ok: false, message: "권한 또는 현재 업무 상태가 올바르지 않습니다." };
  revalidatePath("/admin/news");
  revalidatePath("/news");
  return { ok: true, message: `업무 상태가 ${String(data)}(으)로 변경됐습니다.` };
}

export async function beginNewsReviewAction(_previous: AdminNewsActionState, formData: FormData) {
  return runModerationRpc("news_begin_review", formData);
}

export async function approveNewsArticleAction(_previous: AdminNewsActionState, formData: FormData) {
  return runModerationRpc("news_approve_article", formData);
}

export async function publishNewsArticleAction(_previous: AdminNewsActionState, formData: FormData) {
  return runModerationRpc("news_publish_article", formData);
}
