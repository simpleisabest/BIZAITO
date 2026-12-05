import { findStoreProductBySku, formatKrw, storeMeta } from "../../config/store";

import { issueDownloadLink, type IssuedDownloadLink } from "./downloads";
import {
  canTransition,
  createOrderNo,
  createPaymentId,
  normalizeBuyer,
  parseOrderLines,
  priceOrderLines,
  sumItems,
  type BuyerInput,
  type StoreOrder,
  type StorePaymentMode,
} from "./domain";
import { fetchPortOnePayment, getStorePaymentMode, paymentMatchesOrder } from "./portone";
import { getStoreRepository } from "./repository";

export type CreateOrderResult =
  | { ok: true; order: StoreOrder }
  | { ok: false; error: string };

export async function createStoreOrder(input: {
  lines: unknown;
  buyer: BuyerInput;
  mode?: StorePaymentMode;
}): Promise<CreateOrderResult> {
  const mode = input.mode ?? getStorePaymentMode();
  const buyer = normalizeBuyer(input.buyer);
  if (!buyer.ok) return { ok: false, error: buyer.error };

  const parsed = parseOrderLines(input.lines, storeMeta.maxQuantityPerItem);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const priced = priceOrderLines(parsed.value, findStoreProductBySku, storeMeta.maxQuantityPerItem);
  if (!priced.ok) return { ok: false, error: priced.error };

  const repository = await getStoreRepository();
  const amountKrw = sumItems(priced.value);
  const now = new Date();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const order: StoreOrder = {
      id: globalThis.crypto.randomUUID(),
      orderNo: createOrderNo(now),
      items: priced.value,
      buyerName: buyer.value.name,
      buyerEmail: buyer.value.email,
      buyerPhone: buyer.value.phone,
      amountKrw,
      status: "PENDING",
      pgProvider: null,
      pgPaymentId: null,
      paidAt: null,
      refundReason: null,
      consentMarketing: buyer.value.consentMarketing,
      consentWithdrawalLimited: buyer.value.consentWithdrawalLimited,
      consentPrivacy: buyer.value.consentPrivacy,
      isTest: mode === "test",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    try {
      const saved = await repository.createOrder(order);
      await repository.addEvent({
        orderId: saved.id,
        event: "created",
        payload: {
          orderNo: saved.orderNo,
          items: saved.items.map((item) => ({ sku: item.sku, quantity: item.quantity })),
          amountKrw: saved.amountKrw,
          isTest: saved.isTest,
        },
        createdAt: now.toISOString(),
      });
      return { ok: true, order: saved };
    } catch (error) {
      if (String(error).includes("collision")) continue;
      throw error;
    }
  }

  return { ok: false, error: "order_create_failed" };
}

export type PreparePaymentResult =
  | { ok: true; paymentId: string }
  | { ok: false; error: string };

/** 결제창을 열기 전에 paymentId를 서버에 고정한다(웹훅만 와도 주문을 찾도록). */
export async function prepareStorePayment(orderNo: string): Promise<PreparePaymentResult> {
  const mode = getStorePaymentMode();
  if (mode === "unavailable") return { ok: false, error: "payment_not_configured" };

  const repository = await getStoreRepository();
  const order = await repository.findOrderByNo(orderNo);
  if (!order) return { ok: false, error: "order_not_found" };
  if (order.status === "PAID") return { ok: false, error: "already_paid" };
  if (order.status !== "PENDING" && order.status !== "FAILED") {
    return { ok: false, error: "order_not_payable" };
  }
  if (mode === "test" && !order.isTest) return { ok: false, error: "payment_mode_changed" };

  if (order.pgPaymentId && order.status === "PENDING") {
    return { ok: true, paymentId: order.pgPaymentId };
  }

  const paymentId = mode === "test" ? `test_${order.orderNo}_${Date.now().toString(36)}` : createPaymentId(order.orderNo);
  await repository.updateOrder(order.id, {
    pgPaymentId: paymentId,
    pgProvider: mode === "live" ? "portone" : null,
    status: "PENDING",
    updatedAt: new Date().toISOString(),
  });
  await repository.addEvent({
    orderId: order.id,
    event: "payment_prepared",
    payload: { paymentId, mode },
    createdAt: new Date().toISOString(),
  });
  return { ok: true, paymentId };
}

export type ConfirmPaymentResult =
  | {
      ok: true;
      order: StoreOrder;
      alreadyPaid: boolean;
      download: IssuedDownloadLink | null;
      emailSent: boolean;
    }
  | { ok: false; error: string };

export async function confirmStorePayment(input: {
  orderNo: string;
  paymentId?: string;
  ip?: string | null;
}): Promise<ConfirmPaymentResult> {
  const mode = getStorePaymentMode();
  const repository = await getStoreRepository();
  const order = await repository.findOrderByNo(input.orderNo);
  if (!order) return { ok: false, error: "order_not_found" };

  if (order.status === "PAID") {
    const existingLinks = await repository.listDownloadsByOrder(order.id);
    const download = existingLinks.length > 0 ? null : await issueDownloadLink(order, { ip: input.ip });
    return { ok: true, order, alreadyPaid: true, download, emailSent: false };
  }
  if (mode === "unavailable") return { ok: false, error: "payment_not_configured" };

  const paymentId = input.paymentId ?? order.pgPaymentId ?? "";
  if (!paymentId) return { ok: false, error: "payment_id_missing" };
  if (order.pgPaymentId && paymentId !== order.pgPaymentId) return { ok: false, error: "payment_id_mismatch" };

  const duplicate = await repository.findOrderByPaymentId(paymentId);
  if (duplicate && duplicate.id !== order.id) return { ok: false, error: "payment_id_already_used" };

  let paidAt = new Date().toISOString();

  if (mode === "live") {
    let payment;
    try {
      payment = await fetchPortOnePayment(paymentId);
    } catch {
      return { ok: false, error: "payment_lookup_failed" };
    }
    const mismatch = paymentMatchesOrder({ ...payment, id: paymentId }, order);
    if (mismatch) {
      await repository.addEvent({
        orderId: order.id,
        event: "verification_failed",
        payload: { paymentId, reason: mismatch },
        createdAt: new Date().toISOString(),
      });
      return { ok: false, error: mismatch };
    }
    if (payment.paidAt) paidAt = payment.paidAt;
  } else if (!order.isTest) {
    return { ok: false, error: "test_payment_not_allowed" };
  }

  if (!canTransition(order.status, "PAID")) return { ok: false, error: "invalid_status_transition" };

  const updated = await repository.updateOrder(order.id, {
    status: "PAID",
    pgPaymentId: paymentId,
    pgProvider: mode === "live" ? "portone" : null,
    paidAt,
    updatedAt: new Date().toISOString(),
  });
  await repository.addEvent({
    orderId: order.id,
    event: "paid",
    payload: { paymentId, mode, amountKrw: order.amountKrw, isTest: order.isTest },
    createdAt: new Date().toISOString(),
  });

  const download = await issueDownloadLink(updated, { ip: input.ip });
  let emailSent = false;
  if (download) emailSent = await sendPaidEmail(updated, download);

  return { ok: true, order: updated, alreadyPaid: false, download, emailSent };
}

export type CancelResult = { ok: true; order: StoreOrder } | { ok: false; error: string };

export async function cancelStoreOrder(orderNo: string, reason: string): Promise<CancelResult> {
  const repository = await getStoreRepository();
  const order = await repository.findOrderByNo(orderNo);
  if (!order) return { ok: false, error: "order_not_found" };
  if (!canTransition(order.status, "CANCELLED")) return { ok: false, error: "invalid_status_transition" };
  const updated = await repository.updateOrder(order.id, {
    status: "CANCELLED",
    refundReason: reason,
    updatedAt: new Date().toISOString(),
  });
  await repository.addEvent({
    orderId: order.id,
    event: "cancelled",
    payload: { reason },
    createdAt: new Date().toISOString(),
  });
  return { ok: true, order: updated };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Resend가 설정되어 있을 때만 발송한다. 실패해도 결제·다운로드는 막지 않는다. */
async function sendPaidEmail(order: StoreOrder, download: IssuedDownloadLink): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.STORE_EMAIL_FROM ?? "BIZAITO <noreply@bizaito.com>";
  if (!apiKey) return false;

  const items = order.items
    .map((item) => `<li>${escapeHtml(item.title)} × ${item.quantity} — ${formatKrw(item.amountKrw)}</li>`)
    .join("");
  const html = `
    <div style="font-family:system-ui,sans-serif;line-height:1.7;color:#18243a">
      <h2 style="margin:0 0 8px">결제가 완료되었습니다</h2>
      <p style="margin:0 0 16px">${escapeHtml(order.buyerName)}님, 주문번호 <strong>${escapeHtml(order.orderNo)}</strong></p>
      <ul style="padding-left:18px">${items}</ul>
      <p>결제 금액: <strong>${formatKrw(order.amountKrw)}</strong> (VAT 포함)</p>
      <p style="margin:24px 0">
        <a href="${download.url}" style="display:inline-block;background:#FF6F0F;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700">전자책 다운로드</a>
      </p>
      <p style="font-size:13px;color:#697386">링크는 ${storeMeta.downloadHours}시간 동안 ${download.maxUses}회까지 열립니다.<br/>
      링크가 만료되면 주문조회에서 재발급하거나 ${storeMeta.supportEmail}로 알려 주세요.</p>
      <p style="font-size:12px;color:#8290a8">BIZAITO · ${storeMeta.supportEmail}</p>
    </div>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [order.buyerEmail],
        subject: `[BIZAITO] 결제 완료 · ${order.orderNo}`,
        html,
      }),
    });
    const sent = response.ok;
    await getStoreRepository().then((repository) =>
      repository.addEvent({
        orderId: order.id,
        event: sent ? "mailed" : "mail_failed",
        payload: { status: response.status },
        createdAt: new Date().toISOString(),
      }),
    );
    return sent;
  } catch {
    return false;
  }
}
