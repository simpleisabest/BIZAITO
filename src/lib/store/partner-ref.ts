/**
 * 파트너 링크(`?ref=CODE`) 추적 — 브라우저에만 저장하는 값.
 *
 * 개인정보가 아니라 "어떤 코드로 들어왔는지"만 30일 동안 기억한다.
 * 쿠키·서버 세션을 쓰지 않고 localStorage만 쓴다(동의 없이 추적하지 않는다).
 */

export const PARTNER_REF_KEY = "bizaito.partner.ref";
export const PARTNER_REF_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function normalizeRefCode(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
}

export function readPartnerRef(now = Date.now()): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = window.localStorage.getItem(PARTNER_REF_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw) as { code?: unknown; at?: unknown };
    const at = typeof parsed.at === "number" ? parsed.at : 0;
    if (!at || now - at > PARTNER_REF_TTL_MS) {
      window.localStorage.removeItem(PARTNER_REF_KEY);
      return "";
    }
    return normalizeRefCode(parsed.code);
  } catch {
    return "";
  }
}

export function savePartnerRef(code: string, now = Date.now()) {
  const normalized = normalizeRefCode(code);
  if (typeof window === "undefined" || normalized.length < 4) return "";
  try {
    window.localStorage.setItem(PARTNER_REF_KEY, JSON.stringify({ at: now, code: normalized }));
  } catch {
    // 저장 공간이 없으면 추적을 포기한다(구매는 계속 진행된다).
  }
  return normalized;
}

export function clearPartnerRef() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PARTNER_REF_KEY);
  } catch {
    // 무시
  }
}
