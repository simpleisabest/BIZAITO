"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireApprovedReporter } from "@/lib/news/reporter-write-access";
import { checked, parseNewsDraft, parsePositiveInteger, parseUuid } from "@/lib/news/workflow-input";
import type { ReporterWorkflowState } from "@/lib/news/workflow-state";

function localeFrom(formData: FormData) {
  const locale = formData.get("originalLocale");
  return typeof locale === "string" ? locale : "ko";
}

function rpcError(message: string | undefined) {
  if (!message) return "요청을 처리하지 못했습니다.";
  if (message.includes("verified reporter")) return "검증된 기자만 사용할 수 있습니다.";
  if (message.includes("denied")) return "소유권 또는 현재 업무 상태가 올바르지 않습니다.";
  if (message.includes("attestation required")) return "현재 기사 버전의 Clean Reporter 확인이 필요합니다.";
  if (message.includes("disclosure required")) return "이해관계 공개 저장이 필요합니다.";
  return "NEWS 업무 규칙을 충족하지 못했습니다.";
}

export async function saveNewsDraftAction(
  _previous: ReporterWorkflowState,
  formData: FormData,
): Promise<ReporterWorkflowState> {
  const locale = localeFrom(formData);
  await requireApprovedReporter(locale);
  const input = parseNewsDraft(formData);
  if (!input) return { ok: false, message: "기사 입력값을 확인해 주세요." };

  const articleId = parseUuid(formData.get("articleId"));
  const expectedVersion = articleId ? parsePositiveInteger(formData.get("articleVersion")) : null;
  if (articleId && expectedVersion === null) return { ok: false, message: "기사 버전이 올바르지 않습니다." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("news_save_draft", {
    article_id_value: articleId,
    expected_version_value: expectedVersion,
    headline_value: input.headline,
    summary_value: input.summary,
    body_value: input.body,
    category_value: input.category,
    tags_value: input.tags,
    original_locale_value: input.originalLocale,
    disclosure_type_value: input.disclosureType,
  });
  const row = Array.isArray(data) ? data[0] : null;
  if (error || !row) return { ok: false, message: rpcError(error?.message) };
  revalidatePath(`/${locale}/news/write`);
  return {
    ok: true,
    message: articleId ? "초안을 저장했습니다. 중요 변경 시 확인이 만료됩니다." : "새 기사 초안을 저장했습니다.",
    articleId: row.article_id,
    articleVersion: row.article_version,
    workflowStatus: row.workflow_status,
    disclosureType: input.disclosureType,
  };
}

export async function saveNewsDisclosureAction(
  previous: ReporterWorkflowState,
  formData: FormData,
): Promise<ReporterWorkflowState> {
  const locale = localeFrom(formData);
  await requireApprovedReporter(locale);
  const articleId = parseUuid(formData.get("articleId"));
  const articleVersion = parsePositiveInteger(formData.get("articleVersion"));
  const disclosureType = formData.get("disclosureType");
  if (!articleId || !articleVersion || typeof disclosureType !== "string") {
    return { ...previous, ok: false, message: "먼저 기사 초안을 저장해 주세요." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("news_record_disclosure", {
    article_id_value: articleId,
    expected_version_value: articleVersion,
    content_disclosure_type_value: disclosureType,
    compensation_received_value: checked(formData, "compensationReceived"),
    compensation_type_value: String(formData.get("compensationType") ?? "").trim(),
    commercial_relationship_value: checked(formData, "commercialRelationship"),
    press_material_received_value: checked(formData, "pressMaterialReceived"),
    affiliate_link_present_value: checked(formData, "affiliateLinkPresent"),
  });
  return error
    ? { ...previous, ok: false, message: rpcError(error.message) }
    : { ...previous, ok: true, message: "이해관계 공개를 저장했습니다." };
}

export async function saveCleanReporterAttestationAction(
  previous: ReporterWorkflowState,
  formData: FormData,
): Promise<ReporterWorkflowState> {
  const locale = localeFrom(formData);
  await requireApprovedReporter(locale);
  const articleId = parseUuid(formData.get("articleId"));
  const articleVersion = parsePositiveInteger(formData.get("articleVersion"));
  if (!articleId || !articleVersion) return { ...previous, ok: false, message: "먼저 기사 초안을 저장해 주세요." };
  const confirmations = ["commercialDisclosureConfirmed", "factAccuracyConfirmed", "sourceAccuracyConfirmed", "copyrightConfirmed", "editorialPolicyConfirmed"];
  if (!confirmations.every((name) => checked(formData, name))) {
    return { ...previous, ok: false, message: "모든 확인 항목에 동의해야 합니다." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("news_record_clean_attestation", {
    article_id_value: articleId,
    expected_version_value: articleVersion,
    commercial_disclosure_confirmed_value: true,
    fact_accuracy_confirmed_value: true,
    source_accuracy_confirmed_value: true,
    copyright_confirmed_value: true,
    editorial_policy_confirmed_value: true,
  });
  return error
    ? { ...previous, ok: false, message: rpcError(error.message) }
    : { ...previous, ok: true, message: `Clean Reporter 확인을 기사 버전 ${articleVersion}에 결합해 저장했습니다.` };
}

export async function submitNewsArticleAction(
  previous: ReporterWorkflowState,
  formData: FormData,
): Promise<ReporterWorkflowState> {
  const locale = localeFrom(formData);
  await requireApprovedReporter(locale);
  const articleId = parseUuid(formData.get("articleId"));
  const articleVersion = parsePositiveInteger(formData.get("articleVersion"));
  if (!articleId || !articleVersion) return { ...previous, ok: false, message: "먼저 기사 초안을 저장해 주세요." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("news_submit_article", {
    article_id_value: articleId,
    expected_version_value: articleVersion,
  });
  if (error) return { ...previous, ok: false, message: rpcError(error.message) };
  revalidatePath(`/${locale}/news/write`);
  revalidatePath("/admin/news");
  return { ...previous, ok: true, message: "기사를 제출했습니다.", workflowStatus: String(data) };
}
