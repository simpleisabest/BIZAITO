import { NextResponse } from "next/server";

export function clientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? null;
  return request.headers.get("x-real-ip");
}

type Bucket = { count: number; resetAt: number };

const globalLimiter = globalThis as typeof globalThis & {
  __bizaitoStoreRateLimit?: Map<string, Bucket>;
};

/** 프로세스 단위 간이 제한. 서버리스에서는 인스턴스별로 동작한다. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const map = globalLimiter.__bizaitoStoreRateLimit ?? new Map<string, Bucket>();
  globalLimiter.__bizaitoStoreRateLimit = map;
  const now = Date.now();
  const bucket = map.get(key);
  if (!bucket || bucket.resetAt <= now) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

export function jsonError(status: number, code: string, message: string) {
  return NextResponse.json({ ok: false, code, message }, { status });
}

export function errorMessage(code: string) {
  switch (code) {
    case "invalid_name":
      return "이름을 입력해 주세요.";
    case "invalid_email":
      return "결제·다운로드 안내를 받을 이메일을 정확히 입력해 주세요.";
    case "invalid_phone":
      return "휴대폰 번호를 정확히 입력해 주세요.";
    case "withdrawal_consent_required":
      return "청약철회 제한 고지에 동의해야 결제할 수 있습니다.";
    case "privacy_consent_required":
      return "개인정보 수집·이용 동의가 필요합니다.";
    case "empty_items":
      return "구매할 상품을 선택해 주세요.";
    case "too_many_items":
      return "한 주문에는 상품 4종까지 담을 수 있습니다.";
    case "unknown_product":
      return "판매 중이 아닌 상품이 포함되어 있습니다.";
    case "invalid_quantity":
      return "수량은 1~10개까지 선택할 수 있습니다.";
    case "order_not_found":
      return "주문을 찾을 수 없습니다. 주문번호를 확인해 주세요.";
    case "order_not_payable":
      return "지금은 결제할 수 없는 주문 상태입니다.";
    case "already_paid":
      return "이미 결제가 완료된 주문입니다.";
    case "payment_not_configured":
      return "결제 연동 준비 중입니다. 문의는 support@bizaito.com으로 보내 주세요.";
    case "payment_mode_changed":
      return "결제 환경이 바뀌었습니다. 새로 주문해 주세요.";
    case "payment_id_missing":
      return "결제 정보가 없습니다. 결제를 다시 시도해 주세요.";
    case "payment_not_paid":
      return "아직 결제가 확인되지 않았습니다. 잠시 후 다시 확인해 주세요.";
    case "amount_mismatch":
      return "결제 금액이 주문 금액과 다릅니다. 고객센터로 문의해 주세요.";
    case "payment_lookup_failed":
      return "결제 확인 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
    case "download_limit_reached":
      return "다운로드 링크 발급 한도에 도달했습니다. 고객센터로 문의해 주세요.";
    case "email_mismatch":
      return "주문번호와 이메일이 일치하지 않습니다.";
    case "rate_limited":
      return "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.";
    default:
      return "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
  }
}
