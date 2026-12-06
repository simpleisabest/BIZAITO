import "server-only";

import { NextResponse } from "next/server";

import { company } from "@/config/company";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 8_000;

const storeStatusLabels: Record<string, string> = {
  none: "아직 쇼핑몰이 없음",
  preparing: "쇼핑몰 준비 중",
  running: "이미 쇼핑몰 운영 중",
};

const interestLabels: Record<string, string> = {
  all: "전체 자동화 (상품등록 + 홍보)",
  register: "상품 수집·쇼핑몰 등록",
  promotion: "영상·SNS 홍보",
  undecided: "아직 정하지 못함",
};

type ApplyPayload = {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  storeStatus?: unknown;
  interest?: unknown;
  note?: unknown;
  consent?: unknown;
  website?: unknown;
};

function readString(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function digits(value: string) {
  return value.replace(/[^0-9]/g, "");
}

function isValidEmail(value: string) {
  return value.length <= 320 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  }

  let payload: ApplyPayload;
  try {
    payload = JSON.parse(text) as ApplyPayload;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_request" }, { status: 400 });
  }

  // 허니팟: 자동 입력 봇이 채우는 필드. 사람에게는 보이지 않는다.
  if (readString(payload.website, 200)) {
    return NextResponse.json({ ok: true });
  }

  const name = readString(payload.name, 40);
  const phone = readString(payload.phone, 20);
  const email = readString(payload.email, 320).toLowerCase();
  const storeStatus = readString(payload.storeStatus, 24) || "none";
  const interest = readString(payload.interest, 24) || "all";
  const note = readString(payload.note, 600);
  const phoneDigits = digits(phone);

  if (name.length < 2) {
    return NextResponse.json({ ok: false, error: "invalid_name" }, { status: 400 });
  }
  if (phoneDigits.length < 9 || phoneDigits.length > 11) {
    return NextResponse.json({ ok: false, error: "invalid_phone" }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 });
  }
  if (payload.consent !== true) {
    return NextResponse.json({ ok: false, error: "consent_required" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ ok: false, error: "delivery_unavailable" }, { status: 503 });
  }
  // 도메인 인증 전에는 Resend 샌드박스 발신 주소를 쓴다(계정 소유자 메일로만 발송됨).
  const from = process.env.RECOVERY_EMAIL_FROM?.trim() || "BIZAITO <onboarding@resend.dev>";

  const receivedAt = new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Seoul",
  }).format(new Date());

  const rows: Array<[string, string]> = [
    ["이름", name],
    ["연락처", phone],
    ["이메일", email],
    ["쇼핑몰 상태", storeStatusLabels[storeStatus] ?? storeStatus],
    ["관심 범위", interestLabels[interest] ?? interest],
    ["남긴 말", note || "-"],
    ["접수 시각", receivedAt],
  ];

  const textBody = [
    "[BIZAITO · 클라우드템 무료 체험 신청]",
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    "개인정보 수집·이용 동의: 예",
    "",
    "이 메일은 www.bizaito.com/cloudtem/trial 온라인 신청서에서 자동 발송되었습니다.",
  ].join("\n");

  const htmlBody = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo',sans-serif;line-height:1.7;color:#0f172a">
<h1 style="font-size:20px;margin:0 0 4px">클라우드템 무료 체험 신청</h1>
<p style="margin:0 0 16px;color:#64748b;font-size:13px">www.bizaito.com/cloudtem/trial 온라인 신청서 · ${escapeHtml(receivedAt)}</p>
<table style="border-collapse:collapse;width:100%;max-width:560px">
${rows
  .map(
    ([label, value]) =>
      `<tr><th style="text-align:left;padding:6px 12px 6px 0;color:#64748b;font-size:13px;white-space:nowrap;vertical-align:top">${escapeHtml(label)}</th><td style="padding:6px 0;font-size:14px">${escapeHtml(value)}</td></tr>`,
  )
  .join("\n")}
</table>
<p style="margin:16px 0 0;font-size:12px;color:#64748b">개인정보 수집·이용 동의: 예 · 회신은 신청자 이메일로 보내면 됩니다.</p>
</div>`;

  const response = await fetch("https://api.resend.com/emails", {
    body: JSON.stringify({
      from,
      html: htmlBody,
      reply_to: email,
      subject: `[BIZAITO] 클라우드템 체험 신청 · ${name}`,
      text: textBody,
      to: [process.env.CLOUDTEM_NOTIFY_EMAIL ?? company.email],
    }),
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    method: "POST",
  });

  if (!response.ok) {
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
