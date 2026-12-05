import { NextResponse } from "next/server";

import { clientIp, jsonError, rateLimit } from "@/lib/store/http";
import { submitSellerReview } from "@/lib/seller/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 검증된 구매·다운로드 이력이 있는 사용자만 별점 후기를 남길 수 있다. */
export async function POST(request: Request) {
  const ip = clientIp(request) ?? "unknown";
  if (!rateLimit(`seller-review:${ip}`, 6, 10 * 60_000)) {
    return jsonError(429, "rate_limited", "후기 작성 요청이 너무 많습니다.");
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return jsonError(400, "invalid_body", "요청 형식이 올바르지 않습니다.");

  const result = await submitSellerReview(body);
  if (!result.ok) return jsonError(result.status, result.error, result.message);

  return NextResponse.json(
    {
      ok: true,
      review: {
        rating: result.value.review.rating,
        body: result.value.review.body,
        createdAt: result.value.review.createdAt,
      },
    },
    { status: 201 },
  );
}
