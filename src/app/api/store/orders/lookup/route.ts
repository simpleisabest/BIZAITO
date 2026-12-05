import { NextResponse } from "next/server";

import { publicOrder } from "@/app/api/store/orders/route";
import { normalizeEmail } from "@/lib/store/domain";
import { clientIp, errorMessage, jsonError, rateLimit } from "@/lib/store/http";
import { getStoreRepository } from "@/lib/store/repository";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`lookup:${ip ?? "unknown"}`, 20, 10 * 60_000)) {
    return jsonError(429, "rate_limited", errorMessage("rate_limited"));
  }

  const url = new URL(request.url);
  const orderNo = (url.searchParams.get("orderNo") ?? "").trim().toUpperCase();
  const email = normalizeEmail(url.searchParams.get("email"));
  if (!orderNo || !email) {
    return jsonError(400, "order_not_found", "주문번호와 결제 이메일을 모두 입력해 주세요.");
  }

  const repository = await getStoreRepository();
  const order = await repository.findOrderByNo(orderNo);
  if (!order || order.buyerEmail !== email) {
    return jsonError(404, "email_mismatch", errorMessage("email_mismatch"));
  }

  const downloads = await repository.listDownloadsByOrder(order.id);
  return NextResponse.json({
    ok: true,
    order: publicOrder(order),
    downloadsIssued: downloads.length,
    canReissue: order.status === "PAID" && downloads.length < 5,
  });
}
