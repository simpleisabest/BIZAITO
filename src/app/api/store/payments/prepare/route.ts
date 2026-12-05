import { NextResponse } from "next/server";

import { prepareStorePayment } from "@/lib/store/service";
import { clientIp, errorMessage, jsonError, rateLimit } from "@/lib/store/http";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`prepare:${ip ?? "unknown"}`, 20, 60_000)) {
    return jsonError(429, "rate_limited", errorMessage("rate_limited"));
  }

  const body = (await request.json().catch(() => null)) as { orderNo?: unknown } | null;
  const orderNo = typeof body?.orderNo === "string" ? body.orderNo.trim() : "";
  if (!orderNo) return jsonError(400, "order_not_found", errorMessage("order_not_found"));

  const result = await prepareStorePayment(orderNo);
  if (!result.ok) {
    const status = result.error === "payment_not_configured" ? 503 : 400;
    return jsonError(status, result.error, errorMessage(result.error));
  }
  return NextResponse.json({ ok: true, paymentId: result.paymentId });
}
