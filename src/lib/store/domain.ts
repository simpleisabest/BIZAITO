/**
 * 스토어 도메인 규칙(순수 함수).
 *
 * 이 파일은 런타임 의존성이 없다. 테스트(node --experimental-strip-types)에서
 * 그대로 가져다 쓸 수 있도록 제품 조회는 인자로 받는다.
 */

import type { StoreProduct } from "../../config/store";

export type StoreOrderStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";

/** live: 포트원 실결제 · test: 모의 결제(키 미연결 검수) · unavailable: 결제 잠금 */
export type StorePaymentMode = "live" | "test" | "unavailable";

export type StoreOrderItem = {
  sku: string;
  slug: string;
  title: string;
  unitPriceKrw: number;
  quantity: number;
  amountKrw: number;
};

export type StoreOrder = {
  id: string;
  orderNo: string;
  items: StoreOrderItem[];
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string | null;
  amountKrw: number;
  status: StoreOrderStatus;
  pgProvider: "portone" | null;
  pgPaymentId: string | null;
  paidAt: string | null;
  refundReason: string | null;
  consentMarketing: boolean;
  consentWithdrawalLimited: boolean;
  consentPrivacy: boolean;
  isTest: boolean;
  createdAt: string;
  updatedAt: string;
};

export type StoreOrderEvent = {
  orderId: string;
  event: string;
  payload: Record<string, unknown>;
  createdAt: string;
};

export type StoreDownload = {
  id: string;
  orderId: string;
  tokenHash: string;
  expiresAt: string;
  maxUses: number;
  usedCount: number;
  lastIp: string | null;
  createdAt: string;
};

export type BuyerInput = {
  name: unknown;
  email: unknown;
  phone: unknown;
  consentMarketing: unknown;
  consentWithdrawalLimited: unknown;
  consentPrivacy: unknown;
};

export type NormalizedBuyer = {
  name: string;
  email: string;
  phone: string | null;
  consentMarketing: boolean;
  consentWithdrawalLimited: boolean;
  consentPrivacy: boolean;
};

export type StoreValidationError =
  | "empty_items"
  | "too_many_items"
  | "unknown_product"
  | "invalid_quantity"
  | "invalid_name"
  | "invalid_email"
  | "invalid_phone"
  | "withdrawal_consent_required"
  | "privacy_consent_required";

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: StoreValidationError };

const ORDER_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export const MAX_ITEMS_PER_ORDER = 4;
export const DEFAULT_MAX_QUANTITY = 10;

function randomSuffix(length: number) {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  let out = "";
  for (const byte of bytes) out += ORDER_ALPHABET[byte % ORDER_ALPHABET.length];
  return out;
}

/** A-YYYYMMDD-XXXXXXXX (32진 8자리). 주문번호 자체가 비회원 접근 키 역할을 한다. */
export function createOrderNo(now: Date = new Date()) {
  const y = now.getFullYear();
  const m = `${now.getMonth() + 1}`.padStart(2, "0");
  const d = `${now.getDate()}`.padStart(2, "0");
  return `A-${y}${m}${d}-${randomSuffix(8)}`;
}

export function normalizeEmail(value: unknown) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

export function normalizePhone(value: unknown) {
  if (typeof value !== "string") return null;
  const digits = value.replace(/[^0-9]/g, "");
  if (!digits) return null;
  if (digits.length < 9 || digits.length > 11) return null;
  return digits;
}

export function normalizeBuyer(input: BuyerInput): ValidationResult<NormalizedBuyer> {
  const name = typeof input.name === "string" ? input.name.trim().slice(0, 40) : "";
  if (name.length < 1) return { ok: false, error: "invalid_name" };

  const email = normalizeEmail(input.email);
  if (!isValidEmail(email)) return { ok: false, error: "invalid_email" };

  const rawPhone = typeof input.phone === "string" ? input.phone.trim() : "";
  const phone = rawPhone ? normalizePhone(rawPhone) : null;
  if (rawPhone && !phone) return { ok: false, error: "invalid_phone" };

  if (input.consentWithdrawalLimited !== true) {
    return { ok: false, error: "withdrawal_consent_required" };
  }
  if (input.consentPrivacy !== true) {
    return { ok: false, error: "privacy_consent_required" };
  }

  return {
    ok: true,
    value: {
      name,
      email,
      phone,
      consentMarketing: input.consentMarketing === true,
      consentWithdrawalLimited: true,
      consentPrivacy: true,
    },
  };
}

export type RawOrderLine = { sku: string; quantity: number };

/** 클라이언트 입력을 SKU 기준으로 정리한다. 금액은 여기서 계산하지 않는다. */
export function parseOrderLines(
  input: unknown,
  maxQuantity: number = DEFAULT_MAX_QUANTITY,
): ValidationResult<RawOrderLine[]> {
  if (!Array.isArray(input) || input.length === 0) return { ok: false, error: "empty_items" };
  if (input.length > MAX_ITEMS_PER_ORDER) return { ok: false, error: "too_many_items" };

  const merged = new Map<string, number>();
  for (const raw of input) {
    if (!raw || typeof raw !== "object") return { ok: false, error: "unknown_product" };
    const line = raw as { sku?: unknown; quantity?: unknown };
    const sku = typeof line.sku === "string" ? line.sku.trim() : "";
    if (!sku) return { ok: false, error: "unknown_product" };
    const quantity = typeof line.quantity === "number" ? line.quantity : Number.NaN;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity) {
      return { ok: false, error: "invalid_quantity" };
    }
    merged.set(sku, (merged.get(sku) ?? 0) + quantity);
  }

  const lines: RawOrderLine[] = [];
  for (const [sku, quantity] of merged) lines.push({ sku, quantity });
  return { ok: true, value: lines };
}

/** 서버 가격표로 주문 항목과 총액을 확정한다. */
export function priceOrderLines(
  lines: RawOrderLine[],
  lookup: (sku: string) => StoreProduct | undefined,
  maxQuantity: number = DEFAULT_MAX_QUANTITY,
): ValidationResult<StoreOrderItem[]> {
  const items: StoreOrderItem[] = [];
  for (const line of lines) {
    const product = lookup(line.sku);
    if (!product) return { ok: false, error: "unknown_product" };
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > maxQuantity) {
      return { ok: false, error: "invalid_quantity" };
    }
    items.push({
      sku: product.sku,
      slug: product.slug,
      title: product.title,
      unitPriceKrw: product.priceKrw,
      quantity: line.quantity,
      amountKrw: product.priceKrw * line.quantity,
    });
  }
  if (items.length === 0) return { ok: false, error: "empty_items" };
  return { ok: true, value: items };
}

export function sumItems(items: StoreOrderItem[]) {
  return items.reduce((total, item) => total + item.amountKrw, 0);
}

export function orderIncludesFile(items: StoreOrderItem[], lookup: (sku: string) => StoreProduct | undefined) {
  return items.some((item) => Boolean(lookup(item.sku)?.filePath));
}

/** 포트원 paymentId. 주문번호를 앞에 두어 웹훅만으로 주문을 찾을 수 있다. */
export function createPaymentId(orderNo: string) {
  return `bizaito_${orderNo}_${randomSuffix(6).toLowerCase()}`;
}

export function orderNoFromPaymentId(paymentId: string): string | null {
  const match = /^bizaito_(A-\d{8}-[0-9A-Z]{8})_[a-z0-9]{4,16}$/.exec(paymentId);
  return match ? match[1] : null;
}

export function orderIncludesPaidFile(order: StoreOrder, lookup: (sku: string) => StoreProduct | undefined) {
  return order.status === "PAID" && orderIncludesFile(order.items, lookup);
}

export function isDownloadUsable(download: StoreDownload, now: Date = new Date()) {
  return new Date(download.expiresAt).getTime() > now.getTime() && download.usedCount < download.maxUses;
}

export function remainingUses(download: StoreDownload) {
  return Math.max(0, download.maxUses - download.usedCount);
}

const ALLOWED_TRANSITIONS: Record<StoreOrderStatus, StoreOrderStatus[]> = {
  PENDING: ["PAID", "FAILED", "CANCELLED"],
  PAID: ["REFUNDED", "CANCELLED"],
  FAILED: ["PAID", "CANCELLED"],
  CANCELLED: [],
  REFUNDED: [],
};

export function canTransition(from: StoreOrderStatus, to: StoreOrderStatus) {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${"*".repeat(Math.max(1, local.length - visible.length))}@${domain}`;
}
