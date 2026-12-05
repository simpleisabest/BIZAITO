/**
 * BIZAITO 제휴(AFFILIATE) 정책 상수.
 *
 * 정산 원칙 (2026-12-05 확정)
 * - BIZAITO 판매 수수료는 **정률 10%** 이며, PG 결제 수수료를 포함한 값이다.
 * - 구매자 결제액에서 플랫폼 수수료 10%를 먼저 차감하고, 남은 금액을 판매자와
 *   제휴 마케터가 상품별 제휴율로 나눈다.
 * - 제휴는 **단층(1단계)** 만 인정한다. 다단계·방문판매 구조는 운영하지 않는다.
 * - 제휴 수수료는 환불 대기(7~14일) 후 에스크로에서 정산하고, 개인 파트너 지급액에는
 *   3.3% 원천징수를 적용한다.
 *
 * 화면 계산은 모두 이 파일의 값을 참조한다. 숫자를 화면에 직접 쓰지 않는다.
 */
import { marketplaceProducts, type MarketplaceProduct } from "./marketplace";

export const affiliatePolicy = {
  /** 판매 수수료 정률. PG 결제 수수료 포함. */
  platformFeeRate: 0.1,
  platformFeeIncludesPg: true,
  /** 판매자가 상품별로 정하는 제휴 수수료율 범위(예시 범위). */
  affiliateRateMin: 0.05,
  affiliateRateMax: 0.5,
  /** 시뮬레이터 기본값. 확정 요율이 아니라 계산 예시다. */
  defaultAffiliateRate: 0.2,
  /** 환불 대기 기간. */
  refundHoldDaysMin: 7,
  refundHoldDaysMax: 14,
  /** 개인 파트너 지급액 원천징수. */
  withholdingTaxRate: 0.033,
  /** 단층 제휴만 허용. */
  maxTier: 1,
} as const;

export type EarningsBreakdown = {
  /** 구매자 결제액 합계 */
  gross: number;
  /** 플랫폼 수수료 (10%, PG 포함) */
  platformFee: number;
  /** 수수료 차감 후 분배 재원 */
  distributable: number;
  /** 제휴 마케터 지급액 (세전) */
  affiliateGross: number;
  /** 원천징수 3.3% */
  withholding: number;
  /** 제휴 마케터 실수령 */
  affiliateNet: number;
  /** 판매자 정산액 */
  sellerNet: number;
};

function safeInt(value: number) {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value);
}

/**
 * 1건 판매 기준 분배.
 * platformFee = price * 10% → distributable = price - platformFee
 * affiliateGross = distributable * 제휴율 → sellerNet = distributable - affiliateGross
 */
export function calculateEarnings(priceKrw: number, affiliateRate: number, quantity = 1): EarningsBreakdown {
  const unitPrice = safeInt(priceKrw);
  const rate = Math.min(Math.max(affiliateRate, 0), 1);
  const count = Math.max(1, Math.floor(quantity));
  const gross = unitPrice * count;
  const platformFee = Math.round(unitPrice * affiliatePolicy.platformFeeRate) * count;
  const distributable = gross - platformFee;
  const affiliateGross = Math.round((unitPrice - Math.round(unitPrice * affiliatePolicy.platformFeeRate)) * rate) * count;
  const withholding = Math.floor(affiliateGross * affiliatePolicy.withholdingTaxRate);
  return {
    gross,
    platformFee,
    distributable,
    affiliateGross,
    withholding,
    affiliateNet: affiliateGross - withholding,
    sellerNet: distributable - affiliateGross,
  };
}

export function formatKrw(value: number) {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

export function formatRate(rate: number) {
  const percent = rate * 100;
  const rounded = Math.round(percent);
  return `${Math.abs(percent - rounded) < 0.05 ? rounded : percent.toFixed(1)}%`;
}

/** 제휴 마켓에 노출할 상품. 실제 운영 중인 솔루션만 대상으로 한다. */
export type AffiliateProduct = {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  exampleRate: number;
  priceHint: string;
  /** 제휴 링크를 붙일 BIZAITO 내부 경로 */
  marketHref: string;
};

const categoryLabels: Record<MarketplaceProduct["category"], string> = {
  education: "AI 교육·제작",
  marketing: "마케팅·SEO",
  commerce: "커머스 자동화",
  finance: "금융·데이터",
  utility: "유틸리티",
};

export const affiliateProducts: readonly AffiliateProduct[] = marketplaceProducts
  .filter((product) => product.status === "live")
  .map((product, index) => ({
    slug: product.slug,
    name: product.name,
    category: categoryLabels[product.category],
    tagline: product.tagline,
    exampleRate: [0.2, 0.15, 0.25, 0.2, 0.15, 0.1, 0.15, 0.2][index % 8] ?? affiliatePolicy.defaultAffiliateRate,
    priceHint: "판매자가 정한 가격 기준",
    marketHref: `/market?product=${product.slug}`,
  }));

export function findAffiliateProduct(slug: string | undefined) {
  if (!slug) return undefined;
  return affiliateProducts.find((product) => product.slug === slug);
}

/** 홍보 문구에 쓰는 제휴 링크 예시. 실제 발급 코드가 들어간다. */
export function buildAffiliateLink(slug: string, code: string) {
  const normalized = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12) || "PARTNER01";
  return `https://bizaito.com/market?product=${slug}&ref=${normalized}`;
}
