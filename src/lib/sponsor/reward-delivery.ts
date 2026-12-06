import "server-only";

import { randomUUID } from "node:crypto";

import { company } from "@/config/company";

import {
  formatBusinessNumber,
  PLANNED_MONTHS,
  quoteFirstAdReward,
  type RewardApplication,
} from "./reward";
import { sponsorAdminClient } from "./store";

/**
 * 첫광고 리워드 신청 접수.
 *
 * 남기는 곳은 두 군데다.
 * - Supabase `sponsor_reward_applications` (서비스 롤 키가 연결된 경우)
 * - 운영자 메일(Resend 키가 있는 경우) — 지금 운영에서 실제로 사람이 확인하는 통로
 *
 * 둘 다 없으면 접수한 척하지 않는다. 신청번호와 함께 "메일로 보내 달라"고 정확히 안내한다.
 * (리드가 조용히 사라지는 것이 가장 나쁘다.)
 */

export type RewardApplicationSource = "first-ad-reward-page" | "sponsor-bid";

export type RewardDeliveryResult = Readonly<{
  applicationNo: string;
  stored: boolean;
  emailed: boolean;
  /** 둘 다 실패하면 false. 라우트는 이때 503으로 안내 문구를 돌려준다. */
  accepted: boolean;
}>;

function senderAddress(): string | null {
  const configured = process.env.SPONSOR_EMAIL_FROM?.trim() || process.env.RECOVERY_EMAIL_FROM?.trim();
  if (configured) return configured;
  // 도메인 인증 전에는 Resend 샌드박스 발신 주소를 쓴다(계정 소유자 메일로만 발송됨).
  return process.env.RESEND_API_KEY ? "BIZAITO <onboarding@resend.dev>" : null;
}

export function rewardEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && senderAddress());
}

/** FAR-20261206-4F2A9C 형태. 사람이 메일·전화에서 그대로 부를 수 있는 번호다. */
export function createApplicationNo(now: Date = new Date()): string {
  const stamp = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "Asia/Seoul",
    year: "numeric",
  })
    .format(now)
    .replaceAll("-", "");
  return `FAR-${stamp}-${randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase()}`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function plannedMonthLabel(value: RewardApplication["plannedMonth"]): string {
  if (!value) return "미정";
  return PLANNED_MONTHS.find((item) => item.id === value)?.label ?? "미정";
}

function applicationRows(application: RewardApplication, meta: { applicationNo: string; source: RewardApplicationSource; receivedAt: string }) {
  const quote = application.plannedSpendKrw === null ? null : quoteFirstAdReward(application.plannedSpendKrw);
  return [
    ["신청번호", meta.applicationNo],
    ["사업자명(상호)", application.businessName],
    ["사업자등록번호", formatBusinessNumber(application.businessNumber)],
    ["담당자", application.managerName],
    ["연락처", application.phone],
    ["이메일", application.email],
    ["업종", application.industry],
    ["광고할 페이지", application.landingUrl ?? "-"],
    ["첫 집행 예정 금액", application.plannedSpendKrw === null ? "-" : quote?.message ?? "-"],
    ["첫 집행 예정 시기", plannedMonthLabel(application.plannedMonth)],
    ["신청 경로", meta.source === "sponsor-bid" ? "월간 스폰서 입찰서에서 함께 신청" : "첫광고 리워드 페이지"],
    ["약관 버전", application.termsVersion],
    ["접수 시각", meta.receivedAt],
  ] as const;
}

async function storeApplication(
  application: RewardApplication,
  meta: { applicationNo: string; source: RewardApplicationSource },
): Promise<boolean> {
  const client = sponsorAdminClient();
  if (!client) return false;
  try {
    const { error } = await client.from("sponsor_reward_applications").insert({
      application_no: meta.applicationNo,
      business_name: application.businessName,
      business_number: application.businessNumber,
      manager_name: application.managerName,
      phone: application.phone,
      email: application.email,
      industry: application.industry,
      landing_url: application.landingUrl,
      planned_spend_krw: application.plannedSpendKrw,
      planned_month: application.plannedMonth,
      source: meta.source,
      status: "RECEIVED",
      terms_version: application.termsVersion,
    });
    return !error;
  } catch {
    return false;
  }
}

async function emailApplication(
  application: RewardApplication,
  meta: { applicationNo: string; source: RewardApplicationSource; receivedAt: string },
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = senderAddress();
  if (!apiKey || !from) return false;

  const rows = applicationRows(application, meta);
  const text = [
    "[BIZAITO · 첫광고 리워드 신청]",
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    "조건 확인: 첫 유상 광고 집행 확정(부가세 제외 10만 원 이상, 결제 또는 세금계산서 발행 기준) 후 7영업일 이내 포인트 지급.",
    "리워드: 첫 집행 금액의 100% + 30만 포인트 추가 지급 · 무상 광고 크레딧(현금 환급·출금 불가, 유효기간 90일, 1사업자 1회).",
    "",
    "이 메일은 www.bizaito.com/sponsor/first-ad-reward 신청서에서 자동 발송되었습니다.",
  ].join("\n");

  const html = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo',sans-serif;line-height:1.7;color:#0f172a">
<h1 style="font-size:20px;margin:0 0 4px">첫광고 리워드 신청</h1>
<p style="margin:0 0 16px;color:#64748b;font-size:13px">www.bizaito.com/sponsor/first-ad-reward · ${escapeHtml(meta.receivedAt)}</p>
<table style="border-collapse:collapse;width:100%;max-width:600px">
${rows
  .map(
    ([label, value]) =>
      `<tr><th style="text-align:left;padding:6px 12px 6px 0;color:#64748b;font-size:13px;white-space:nowrap;vertical-align:top">${escapeHtml(label)}</th><td style="padding:6px 0;font-size:14px">${escapeHtml(value)}</td></tr>`,
  )
  .join("\n")}
</table>
<p style="margin:16px 0 0;font-size:12px;color:#64748b">개인정보 수집·이용 동의: 예 · 리워드 조건 동의: 예 · 회신은 신청자 이메일로 보내면 됩니다.</p>
</div>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      body: JSON.stringify({
        from,
        html,
        reply_to: application.email,
        subject: `[BIZAITO] 첫광고 리워드 신청 · ${application.businessName} (${meta.applicationNo})`,
        text,
        to: [process.env.SPONSOR_NOTIFY_EMAIL?.trim() || company.email],
      }),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      method: "POST",
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function submitRewardApplication(
  application: RewardApplication,
  source: RewardApplicationSource = "first-ad-reward-page",
): Promise<RewardDeliveryResult> {
  const applicationNo = createApplicationNo();
  const receivedAt = new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Seoul",
  }).format(new Date());

  const [stored, emailed] = await Promise.all([
    storeApplication(application, { applicationNo, source }),
    emailApplication(application, { applicationNo, receivedAt, source }),
  ]);

  return { accepted: stored || emailed, applicationNo, emailed, stored };
}
