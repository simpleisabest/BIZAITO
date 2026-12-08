import { NextResponse } from "next/server";

import { publicOrder } from "@/app/api/store/orders/route";
import { clientIp, errorMessage, jsonError, rateLimit } from "@/lib/store/http";
import { confirmStorePayment } from "@/lib/store/service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`verify:${ip ?? "unknown"}`, 30, 60_000)) {
    return jsonError(429, "rate_limited", errorMessage("rate_limited"));
  }

  const body = (await request.json().catch(() => null)) as
    | { orderNo?: unknown; paymentId?: unknown }
    | null;
  const orderNo = typeof body?.orderNo === "string" ? body.orderNo.trim() : "";
  const paymentId = typeof body?.paymentId === "string" ? body.paymentId.trim() : undefined;
  if (!orderNo) return jsonError(400, "order_not_found", errorMessage("order_not_found"));

  const result = await confirmStorePayment({ orderNo, paymentId, ip });
  if (!result.ok) {
    const status = result.error === "payment_not_configured" ? 503 : 400;
    return jsonError(status, result.error, errorMessage(result.error));
  }

  return NextResponse.json({
    ok: true,
    order: publicOrder(result.order),
    alreadyPaid: result.alreadyPaid,
    testPayment: result.testPayment,
    message: result.testPayment ? "테스트 결제 완료 — 실제 청구·실상품 발송 없음" : undefined,
    download: result.download ? { url: result.download.url, expiresAt: result.download.expiresAt, maxUses: result.download.maxUses } : null,
    emailSent: result.emailSent,
  });
}
