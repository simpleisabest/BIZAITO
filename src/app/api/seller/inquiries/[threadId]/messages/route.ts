import { NextResponse } from "next/server";

import { clientIp, jsonError, rateLimit } from "@/lib/store/http";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";
import { postSellerInquiryMessage } from "@/lib/seller/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 스레드에 메시지를 남긴다. 판매자 답변은 로그인 계정이 판매자 이메일과 같아야 한다. */
export async function POST(request: Request, context: { params: Promise<{ threadId: string }> }) {
  const ip = clientIp(request) ?? "unknown";
  if (!rateLimit(`seller-message:${ip}`, 30, 10 * 60_000)) {
    return jsonError(429, "rate_limited", "메시지가 너무 많습니다. 잠시 후 다시 시도해 주세요.");
  }
  const { threadId } = await context.params;
  const body = (await request.json().catch(() => null)) as { role?: unknown; body?: unknown } | null;
  if (!body) return jsonError(400, "invalid_body", "요청 형식이 올바르지 않습니다.");

  const role = body.role === "seller" ? "seller" : "buyer";
  const member = role === "seller" ? await getCurrentMemberAccess().catch(() => null) : null;
  const accessEmail =
    member && member.status !== "unauthenticated" ? member.user.email?.trim().toLowerCase() ?? null : null;

  const result = await postSellerInquiryMessage({ accessEmail, body: body.body, role, threadId });
  if (!result.ok) return jsonError(result.status, result.error, result.message);

  return NextResponse.json(
    {
      ok: true,
      message: {
        id: result.value.message.id,
        role: result.value.message.role,
        body: result.value.message.body,
        createdAt: result.value.message.createdAt,
      },
      notice: result.value.masked.length > 0 ? "개인 연락처로 보이는 부분은 자동으로 가렸습니다." : null,
    },
    { status: 201 },
  );
}
