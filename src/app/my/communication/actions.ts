"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

async function authenticatedClient() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login?next=%2Fmy%2Fcommunication");
  return supabase;
}

export async function createGroupAction(formData: FormData) {
  const supabase = await authenticatedClient();
  const { error } = await supabase.rpc("create_customer_group", {
    name_value: required(formData, "name"),
    description_value: optional(formData, "description"),
    customer_ids_value: formData.getAll("customerIds").filter((value): value is string => typeof value === "string"),
  });
  if (error) throw new Error("고객 그룹을 생성하지 못했습니다.");
  revalidatePath("/my/communication");
}

export async function createTemplateAction(formData: FormData) {
  const supabase = await authenticatedClient();
  const { error } = await supabase.rpc("create_communication_template", {
    name_value: required(formData, "name"), category_value: required(formData, "category"),
    channel_value: required(formData, "channel"), subject_value: optional(formData, "subject"),
    body_value: required(formData, "body"),
  });
  if (error) throw new Error("메시지 템플릿을 생성하지 못했습니다.");
  revalidatePath("/my/communication");
}

export async function createCampaignAction(formData: FormData) {
  const supabase = await authenticatedClient();
  const scheduledAt = optionalDate(formData, "scheduledAt");
  const saveAsDraft = formData.get("intent") !== "schedule";
  if (!saveAsDraft && !scheduledAt) throw new Error("예약 발송 시각이 필요합니다.");
  const { error } = await supabase.rpc("create_communication_campaign", {
    name_value: required(formData, "name"), channel_value: required(formData, "channel"),
    audience_type_value: required(formData, "audienceType"),
    customer_ids_value: formData.getAll("customerIds").filter((value): value is string => typeof value === "string"),
    group_id_value: optional(formData, "groupId"), template_id_value: optional(formData, "templateId"),
    subject_value: optional(formData, "subject"), body_value: required(formData, "body"),
    scheduled_at_value: scheduledAt, save_as_draft_value: saveAsDraft,
    idempotency_key_value: crypto.randomUUID(),
  });
  if (error) throw new Error(error.message.includes("DYNAMIC_SEGMENT") ? "Dynamic Segment 실행기는 아직 구현되지 않았습니다." : "Campaign을 저장하지 못했습니다.");
  revalidatePath("/my"); revalidatePath("/my/communication"); revalidatePath("/my/notifications");
}

export async function createAutomationAction(formData: FormData) {
  const supabase = await authenticatedClient();
  const triggerConfig = {
    offsetDays: numberOrNull(formData, "offsetDays"), dayOfWeek: optional(formData, "dayOfWeek"),
    localTime: optional(formData, "localTime"), dateSource: optional(formData, "dateSource"),
  };
  const { error } = await supabase.rpc("create_communication_automation", {
    name_value: required(formData, "name"), trigger_type_value: required(formData, "triggerType"),
    trigger_config_value: triggerConfig, audience_type_value: required(formData, "audienceType"),
    group_id_value: optional(formData, "groupId"), channel_value: required(formData, "channel"),
    template_id_value: required(formData, "templateId"), next_run_at_value: optionalDate(formData, "nextRunAt"),
  });
  if (error) throw new Error("자동화 규칙을 저장하지 못했습니다.");
  revalidatePath("/my/communication");
}

function required(formData: FormData, key: string) { const value = optional(formData, key); if (!value) throw new Error(`${key} 값이 필요합니다.`); return value; }
function optional(formData: FormData, key: string) { const value = formData.get(key); return typeof value === "string" && value.trim() ? value.trim() : null; }
function optionalDate(formData: FormData, key: string) { const value = optional(formData, key); if (!value) return null; const date = new Date(value); if (Number.isNaN(date.getTime())) throw new Error("올바른 날짜가 필요합니다."); return date.toISOString(); }
function numberOrNull(formData: FormData, key: string) { const value = optional(formData, key); if (!value) return null; const number = Number(value); return Number.isFinite(number) ? number : null; }
