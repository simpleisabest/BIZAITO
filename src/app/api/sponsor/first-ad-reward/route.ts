import "server-only";

import { NextResponse } from "next/server";

import { company } from "@/config/company";
import { screenAdvertiser } from "@/lib/sponsor/engine";
import { clientAddress, rateLimit } from "@/lib/sponsor/rate-limit";
import { quoteFirstAdReward, validateRewardApplication } from "@/lib/sponsor/reward";
import { submitRewardApplication } from "@/lib/sponsor/reward-delivery";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 8_000;

/**
 * 첫광고 리워드 신청 접수.
 *
 * - 신청은 상담이 아니라 "리워드 지급 대상 등록"이다. 조건(첫 유상 집행 10만 원 이상)을 채우면 자동으로 지급 심사로 넘어간다.
 * - 저장소(Supabase)와 메일(Resend) 중 하나라도 성공해야 접수로 본다. 둘 다 없으면 503으로 정확히 안내한다.
 */
export async function POST(request: Request) {
  const address = clientAddress(request);
  const limit = rateLimit(`first-ad-reward:${address}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { message: "신청 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.", ok: false },
      { headers: { "retry-after": String(limit.retryAfterSeconds) }, status: 429 },
    );
  }

  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return NextResponse.json({ message: "입력 내용이 너무 깁니다.", ok: false }, { status: 413 });
  }

  let payload: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid body");
    payload = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ message: "요청 형식이 올바르지 않습니다.", ok: false }, { status: 400 });
  }

  // 허니팟: 자동 입력 봇이 채우는 필드. 사람에게는 보이지 않는다.
  if (typeof payload.website === "string" && payload.website.trim()) {
    return NextResponse.json({ ok: true });
  }

  const result = validateRewardApplication(payload);
  if (!result.ok) {
    return NextResponse.json(
      { errors: result.errors, message: "입력한 내용을 확인해 주세요.", ok: false },
      { status: 400 },
    );
  }

  const screening = screenAdvertiser({
    businessName: result.value.businessName,
    industry: result.value.industry,
    landingUrl: result.value.landingUrl ?? "",
  });
  if (screening.result === "BLOCK") {
    return NextResponse.json(
      {
        errors: [{ field: "industry", message: screening.reason ?? "게재할 수 없는 업종입니다." }],
        message: screening.reason ?? "게재할 수 없는 업종입니다.",
        ok: false,
      },
      { status: 400 },
    );
  }

  const delivery = await submitRewardApplication(result.value, "first-ad-reward-page");
  const quote = result.value.plannedSpendKrw === null ? null : quoteFirstAdReward(result.value.plannedSpendKrw);

  if (!delivery.accepted) {
    return NextResponse.json(
      {
        applicationNo: delivery.applicationNo,
        code: "delivery_unavailable",
        message: `지금은 온라인 접수가 잠시 닫혀 있습니다. ${company.email} 로 사업자명·연락처를 보내 주시면 같은 조건으로 접수해 드립니다. 신청번호: ${delivery.applicationNo}`,
        ok: false,
      },
      { status: 503 },
    );
  }

  return NextResponse.json({
    applicationNo: delivery.applicationNo,
    delivery: { emailed: delivery.emailed, stored: delivery.stored },
    ok: true,
    quote,
    review: screening.result === "REVIEW",
  });
}
