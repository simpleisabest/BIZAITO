/**
 * 파트너(제휴) 링크 순수 함수 — 브라우저·서버가 같은 규칙을 쓴다.
 *
 * `src/config/partner.ts`가 이 파일을 그대로 다시 내보내므로, 화면(클라이언트)에서는
 * 상품 카탈로그가 딸려 오지 않도록 이 파일만 가져다 쓴다.
 */

export const PARTNER_LINK_ORIGIN = "https://www.bizaito.com";

/** 파트너 코드 정규화 — 대문자·숫자만, 4~12자. */
export function normalizePartnerCode(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
}

export function isValidPartnerCode(code: string) {
  return /^[A-Z0-9]{4,12}$/.test(code);
}

/**
 * 제휴 링크 — 항상 서비스 루트가 아닌 **상품 상세 주소**로 만든다.
 * (링크를 받은 사람이 바로 그 상품을 보게 하고, 결제까지 이어진다)
 */
export function buildPartnerLink(slug: string, code: string) {
  const normalized = normalizePartnerCode(code);
  if (!normalized || !slug) return "";
  return `${PARTNER_LINK_ORIGIN}/store/${slug}?ref=${normalized}`;
}
