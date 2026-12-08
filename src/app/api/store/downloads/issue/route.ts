import { NextResponse } from "next/server";

import { issueDownloadLink } from "@/lib/store/downloads";
import { normalizeEmail } from "@/lib/store/domain";
import { clientIp, errorMessage, jsonError, rateLimit } from "@/lib/store/http";
import { getStoreRepository } from "@/lib/store/repository";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`issue:${ip ?? "unknown"}`, 15, 10 * 60_000)) {
    return jsonError(429, "rate_limited", errorMessage("rate_limited"));
  }

  const body = (await request.json().catch(() => null)) as
    | { orderNo?: unknown; email?: unknown }
    | null;
  const orderNo = typeof body?.orderNo === "string" ? body.orderNo.trim().toUpperCase() : "";
  const email = body?.email === undefined ? null : normalizeEmail(body.email);
  if (!orderNo) return jsonError(400, "order_not_found", errorMessage("order_not_found"));

  const repository = await getStoreRepository();
  const order = await repository.findOrderByNo(orderNo);
  if (!order || (email && order.buyerEmail !== email)) {
    return jsonError(404, "email_mismatch", errorMessage("email_mismatch"));
  }
  if (order.status !== "PAID") {
    return jsonError(409, "order_not_payable", "결제가 확인된 주문만 다운로드할 수 있습니다.");
  }
  if (order.isTest) {
    return jsonError(409, "test_payment_no_download", "테스트 결제 주문은 실제 상품을 발송하지 않습니다.");
  }

  const download = await issueDownloadLink(order, { ip });
  if (!download) {
    return jsonError(429, "download_limit_reached", errorMessage("download_limit_reached"));
  }

  return NextResponse.json({
    ok: true,
    download: { url: download.url, expiresAt: download.expiresAt, maxUses: download.maxUses },
  });
}
