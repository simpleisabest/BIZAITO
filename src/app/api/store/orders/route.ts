import { NextResponse } from "next/server";

import { getStorePaymentMode } from "@/lib/store/portone";
import { createStoreOrder } from "@/lib/store/service";
import { clientIp, errorMessage, jsonError, rateLimit } from "@/lib/store/http";
import type { StoreOrder } from "@/lib/store/domain";

export const runtime = "nodejs";

type OrderRequestBody = {
  items?: unknown;
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  ref?: unknown;
  consentMarketing?: unknown;
  consentWithdrawalLimited?: unknown;
  consentPrivacy?: unknown;
};

export function publicOrder(order: StoreOrder) {
  return {
    orderNo: order.orderNo,
    items: order.items,
    amountKrw: order.amountKrw,
    buyerName: order.buyerName,
    buyerEmail: order.buyerEmail,
    status: order.status,
    isTest: order.isTest,
    createdAt: order.createdAt,
    paidAt: order.paidAt,
  };
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`order:${ip ?? "unknown"}`, 15, 60_000)) {
    return jsonError(429, "rate_limited", errorMessage("rate_limited"));
  }

  const body = (await request.json().catch(() => null)) as OrderRequestBody | null;
  if (!body) return jsonError(400, "invalid_body", "요청 형식이 올바르지 않습니다.");

  const result = await createStoreOrder({
    lines: body.items,
    partnerRef: typeof body.ref === "string" ? body.ref : undefined,
    buyer: {
      name: body.name,
      email: body.email,
      phone: body.phone,
      consentMarketing: body.consentMarketing,
      consentWithdrawalLimited: body.consentWithdrawalLimited,
      consentPrivacy: body.consentPrivacy,
    },
    mode: getStorePaymentMode(),
  });

  if (!result.ok) return jsonError(400, result.error, errorMessage(result.error));

  return NextResponse.json(
    { ok: true, order: publicOrder(result.order) },
    { status: 201 },
  );
}
