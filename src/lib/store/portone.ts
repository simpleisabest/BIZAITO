import { createHmac, timingSafeEqual } from "node:crypto";

import type { StoreOrder, StorePaymentMode } from "./domain";

export type StorePaymentEnv = {
  storeId: string;
  channelKey: string;
  apiSecret: string;
  webhookSecret: string;
};

export function getStorePaymentEnv(): StorePaymentEnv {
  return {
    storeId: process.env.PORTONE_STORE_ID ?? process.env.NEXT_PUBLIC_PORTONE_STORE_ID ?? "",
    channelKey: process.env.PORTONE_CHANNEL_KEY ?? process.env.NEXT_PUBLIC_PORTONE_CHANNEL_KEY ?? "",
    apiSecret: process.env.PORTONE_API_SECRET ?? "",
    webhookSecret: process.env.PORTONE_WEBHOOK_SECRET ?? "",
  };
}

/**
 * 결제 모드.
 * - live: 상점 ID·채널 키·API 시크릿이 모두 있을 때만.
 * - test: 키가 없고 STORE_TEST_MODE=1(또는 개발 서버)일 때. 실제 결제 없이 흐름 검수.
 * - unavailable: 그 외. 결제 버튼을 잠근다(운영 사고 방지).
 */
export function getStorePaymentMode(): StorePaymentMode {
  const { storeId, channelKey, apiSecret } = getStorePaymentEnv();
  if (storeId && channelKey && apiSecret) return "live";
  const testAllowed = process.env.STORE_TEST_MODE === "1" || process.env.NODE_ENV !== "production";
  return testAllowed ? "test" : "unavailable";
}

export function publicPaymentConfig() {
  const { storeId, channelKey } = getStorePaymentEnv();
  return { storeId, channelKey, testChannel: isTestChannel() };
}

/**
 * 채널이 "테스트 환경" 채널인지. PG 심사 전 사전검수용 채널을 실제 도메인에
 * 연결할 때 `PORTONE_CHANNEL_TEST=1` 로 표시한다. 화면에는 테스트 결제 안내를 띄우고,
 * 실제 카드 승인은 일어나지 않는다.
 */
export function isTestChannel(): boolean {
  return process.env.PORTONE_CHANNEL_TEST === "1";
}

export type PortOnePayment = {
  id: string;
  status: string;
  transactionId?: string;
  totalAmount?: number;
  currency?: string;
  storeId?: string;
  paidAt?: string;
  orderName?: string;
};

export class PortOneApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "PortOneApiError";
    this.status = status;
  }
}

/** 포트원 V2 결제 단건 조회. 서버에서만 호출한다. */
export async function fetchPortOnePayment(paymentId: string): Promise<PortOnePayment> {
  const { apiSecret } = getStorePaymentEnv();
  if (!apiSecret) throw new PortOneApiError("portone_api_secret_missing", 500);

  const response = await fetch(`https://api.portone.io/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `PortOne ${apiSecret}` },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new PortOneApiError(`portone_lookup_failed:${response.status}`, response.status);
  }
  const body = (await response.json()) as {
    id?: string;
    status?: string;
    transactionId?: string;
    amount?: { total?: number };
    currency?: string;
    storeId?: string;
    paidAt?: string;
    orderName?: string;
  };
  return {
    id: body.id ?? paymentId,
    status: body.status ?? "UNKNOWN",
    transactionId: body.transactionId,
    totalAmount: body.amount?.total,
    currency: body.currency,
    storeId: body.storeId,
    paidAt: body.paidAt,
    orderName: body.orderName,
  };
}

/** 결제 건이 이 주문과 일치하는지 검사한다. 문제가 없으면 null. */
export function paymentMatchesOrder(payment: PortOnePayment, order: StoreOrder): string | null {
  const { storeId } = getStorePaymentEnv();
  if (payment.status !== "PAID") return "payment_not_paid";
  if (payment.id !== order.pgPaymentId) return "payment_id_mismatch";
  if (payment.totalAmount !== order.amountKrw) return "amount_mismatch";
  if (payment.currency && payment.currency !== "KRW") return "currency_mismatch";
  if (storeId && payment.storeId && payment.storeId !== storeId) return "store_mismatch";
  return null;
}

export type PortOneWebhookEvent = {
  type: string;
  timestamp?: string;
  data?: {
    storeId?: string;
    paymentId?: string;
    transactionId?: string;
    cancellationId?: string;
  };
};

function webhookKey(secret: string) {
  const raw = secret.startsWith("whsec_") ? secret.slice("whsec_".length) : secret;
  const decoded = Buffer.from(raw, "base64");
  return decoded.length > 0 ? decoded : Buffer.from(secret, "utf8");
}

/**
 * 표준 웹훅(Standard Webhooks) 서명 검증.
 * 서명 대상: `${webhook-id}.${webhook-timestamp}.${rawBody}` (HMAC-SHA256, base64)
 */
export function verifyPortOneWebhook(rawBody: string, headers: Headers, now = Date.now()): boolean {
  const { webhookSecret } = getStorePaymentEnv();
  if (!webhookSecret) return false;

  const id = headers.get("webhook-id");
  const timestamp = headers.get("webhook-timestamp");
  const signatureHeader = headers.get("webhook-signature");
  if (!id || !timestamp || !signatureHeader) return false;

  const timestampSeconds = Number.parseInt(timestamp, 10);
  if (!Number.isFinite(timestampSeconds)) return false;
  if (Math.abs(now / 1000 - timestampSeconds) > 300) return false;

  const expected = createHmac("sha256", webhookKey(webhookSecret))
    .update(`${id}.${timestamp}.${rawBody}`)
    .digest();

  for (const part of signatureHeader.split(" ")) {
    const [version, signature] = part.split(",");
    if (version !== "v1" || !signature) continue;
    const provided = Buffer.from(signature, "base64");
    if (provided.length === expected.length && timingSafeEqual(provided, expected)) return true;
  }
  return false;
}

export function parseWebhookEvent(rawBody: string): PortOneWebhookEvent | null {
  try {
    const parsed = JSON.parse(rawBody) as PortOneWebhookEvent;
    if (typeof parsed?.type !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}
