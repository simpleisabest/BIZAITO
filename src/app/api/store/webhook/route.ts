import { NextResponse } from "next/server";

import { getStoreRepository } from "@/lib/store/repository";
import type { StoreOrderEvent } from "@/lib/store/domain";
import { orderNoFromPaymentId } from "@/lib/store/domain";
import { markPartnerReferralCancelledSafe } from "@/lib/partner/hooks";
import { parseWebhookEvent, verifyPortOneWebhook } from "@/lib/store/portone";
import { confirmStorePayment } from "@/lib/store/service";

export const runtime = "nodejs";

/**
 * 포트원 V2 웹훅.
 * - 서명(Standard Webhooks)을 먼저 검증한다. 시크릿이 없으면 거부한다.
 * - 결제 완료는 본문만 믿지 않고 결제 단건 조회로 다시 확인한다(confirmStorePayment).
 * - 같은 paymentId가 여러 번 와도 주문은 한 번만 PAID가 된다.
 */
export async function POST(request: Request) {
  const rawBody = await request.text();

  if (!verifyPortOneWebhook(rawBody, request.headers)) {
    return NextResponse.json({ ok: false, error: "invalid_signature" }, { status: 401 });
  }

  const event = parseWebhookEvent(rawBody);
  if (!event) return NextResponse.json({ ok: true, ignored: true });

  const paymentId = event.data?.paymentId;
  if (!paymentId) return NextResponse.json({ ok: true, ignored: true });

  const repository = await getStoreRepository();

  if (event.type === "Transaction.Paid") {
    const byPayment = await repository.findOrderByPaymentId(paymentId);
    const orderNo = byPayment?.orderNo ?? orderNoFromPaymentId(paymentId);
    if (!orderNo) return NextResponse.json({ ok: true, ignored: true });

    const result = await confirmStorePayment({ orderNo, paymentId });
    if (!result.ok) {
      // 조회 실패만 재시도(500)한다. 금액 불일치·중복 결제처럼 다시 시도해도 같은 결과인
      // 오류는 200으로 끝내 무한 재시도를 막는다.
      const retryable = result.error === "payment_lookup_failed";
      return NextResponse.json({ ok: false, error: result.error }, { status: retryable ? 500 : 200 });
    }
    return NextResponse.json({ ok: true });
  }

  if (event.type === "Transaction.Failed" || event.type === "Transaction.Cancelled") {
    const order = await repository.findOrderByPaymentId(paymentId);
    if (!order) return NextResponse.json({ ok: true, ignored: true });

    const nextStatus = event.type === "Transaction.Cancelled" ? "REFUNDED" : "FAILED";
    const allowed = event.type === "Transaction.Cancelled" ? order.status === "PAID" : order.status === "PENDING";
    if (allowed) {
      await repository.updateOrder(order.id, {
        status: nextStatus,
        refundReason: event.type === "Transaction.Cancelled" ? "포트원 결제 취소" : null,
        updatedAt: new Date().toISOString(),
      });
      const audit: StoreOrderEvent = {
        orderId: order.id,
        event: event.type === "Transaction.Cancelled" ? "refunded" : "failed",
        payload: { paymentId, transactionId: event.data?.transactionId ?? null },
        createdAt: new Date().toISOString(),
      };
      await repository.addEvent(audit);
      if (event.type === "Transaction.Cancelled") await markPartnerReferralCancelledSafe(order.orderNo);
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true, ignored: true });
}
