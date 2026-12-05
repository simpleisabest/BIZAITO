import { NextResponse } from "next/server";

import { clientIp, jsonError, rateLimit } from "@/lib/store/http";
import { createSellerInquiry, listSellerInquiryMessages } from "@/lib/seller/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 상품 상세의 '판매자에게 문의하기' — 내부 1:1 스레드를 연다. */
export async function POST(request: Request) {
  const ip = clientIp(request) ?? "unknown";
  if (!rateLimit(`seller-inquiry:${ip}`, 8, 10 * 60_000)) {
    return jsonError(429, "rate_limited", "문의가 너무 많습니다. 잠시 후 다시 시도해 주세요.");
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return jsonError(400, "invalid_body", "요청 형식이 올바르지 않습니다.");

  const result = await createSellerInquiry(body);
  if (!result.ok) return jsonError(result.status, result.error, result.message);

  return NextResponse.json(
    {
      ok: true,
      thread: { id: result.value.thread.id, productTitle: result.value.thread.productTitle },
      message: {
        id: result.value.message.id,
        role: result.value.message.role,
        body: result.value.message.body,
        createdAt: result.value.message.createdAt,
      },
      masked: result.value.masked,
      notice: result.value.masked.length > 0 ? "개인 연락처로 보이는 부분은 자동으로 가렸습니다." : null,
    },
    { status: 201 },
  );
}

/** 스레드 메시지 조회(?threadId=). */
export async function GET(request: Request) {
  const threadId = new URL(request.url).searchParams.get("threadId")?.trim() ?? "";
  if (!threadId) return jsonError(400, "thread_required", "문의 번호가 필요합니다.");
  const result = await listSellerInquiryMessages(threadId);
  if (!result.ok) return jsonError(result.status, result.error, result.message);
  return NextResponse.json({
    ok: true,
    thread: {
      id: result.value.thread.id,
      status: result.value.thread.status,
      productTitle: result.value.thread.productTitle,
    },
    messages: result.value.messages.map((message) => ({
      id: message.id,
      role: message.role,
      body: message.body,
      createdAt: message.createdAt,
    })),
  });
}
