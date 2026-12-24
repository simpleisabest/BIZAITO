/**
 * BIZAITO 제휴(AFFILIATE) 정책 상수.
 *
 * 정산 원칙 (2026-12-05 확정)
 * - BIZAITO 판매 수수료는 **정률 10%** 이며, PG 결제 수수료를 포함한 값이다.
 * - 구매자 결제액에서 플랫폼 수수료 10%를 먼저 차감하고, 남은 금액을 판매자와
 *   제휴 마케터가 상품별 제휴율로 나눈다.
 * - 제휴는 **단층(1단계)** 만 인정한다. 다단계·방문판매 구조는 운영하지 않는다.
 * - 제휴 수수료는 환불 대기(7~14일) 후 에스크로에서 정산하고, 개인 파트너 지급액에는
 *   원천징수를 적용한다. 2027-01-01 지급분부터 소득세법 개정(법률 제22151호)으로 3.3% → 2.2%.
 *   단, 의료보건·보험모집인·방문판매원·음료배달 등 예외 업종은 3.3%를 유지한다.
 *
 * 화면 계산은 모두 이 파일의 값을 참조한다. 숫자를 화면에 직접 쓰지 않는다.
 */
import { marketplaceProducts, type MarketplaceProduct } from "./marketplace";

export const affiliatePolicy = {
  /** 판매 수수료 정률. PG 결제 수수료 포함. */
  platformFeeRate: 0.1,
  platformFeeIncludesPg: true,
  /**
   * 제휴 수수료율 선택 범위 (2026-12-06 확정).
   * 0%(미사용) 또는 10%~80%까지 5% 단위로만 고를 수 있다.
   */
  affiliateRateMin: 0.1,
  affiliateRateMax: 0.8,
  affiliateRateStep: 0.05,
  /** 0%는 '제휴 미사용'으로 별도 허용한다. */
  affiliateRateAllowZero: true,
  /** 요율 변경은 월 1회만 가능하다. */
  affiliateRateChangeMonthlyLimit: 1,
  /** 요율 변경 시 직전 요율 대비 ±10%p를 넘을 수 없다. */
  affiliateRateMaxDelta: 0.1,
  /** 시뮬레이터 기본값. 확정 요율이 아니라 계산 예시다. */
  defaultAffiliateRate: 0.2,
  /** 환불 대기 기간. */
  refundHoldDaysMin: 7,
  refundHoldDaysMax: 14,
  /**
   * 개인 파트너 지급액 원천징수 — 2027-01-01 지급분부터 2.2%.
   * (소득세법 개정 · 법률 제22151호: 2027-01-01 지급분부터 소득세 2% + 지방소득세 0.2%)
   * 2026-12-31 이전 지급분은 종전 3.3%를 적용한다.
   */
  withholdingTaxRate: 0.022,
  /** 의료보건·보험모집인·방문판매원·음료배달 등 예외 업종은 3.3% 유지. */
  withholdingTaxRateException: 0.033,
  /** 2026-12-31 이전 지급분의 종전 원천징수율(3.3%). */
  withholdingTaxRateBeforeChange: 0.033,
  /** 지급일 기준 개정 세율 적용 시작일. */
  withholdingTaxRateChangeDate: "2027-01-01",
  /** 단층 제휴만 허용. */
  maxTier: 1,
} as const;

/**
 * 지급일(payoutDate) 기준 개인 파트너 원천징수율.
 * - 2027-01-01 지급분부터 2.2% (소득세법 개정 · 법률 제22151호)
 * - 그 전 지급분은 3.3%
 * - 의료보건·보험모집인·방문판매원·음료배달 등 예외 업종(isException=true)은 3.3% 유지
 */
export function withholdingRateFor(payoutDate?: string | Date | null, isException = false): number {
  if (isException) return affiliatePolicy.withholdingTaxRateException;
  if (payoutDate === undefined || payoutDate === null) return affiliatePolicy.withholdingTaxRate;
  const ms = typeof payoutDate === "string" ? Date.parse(payoutDate) : payoutDate.getTime();
  if (!Number.isFinite(ms)) return affiliatePolicy.withholdingTaxRate;
  return ms >= Date.parse("2027-01-01T00:00:00+09:00")
    ? affiliatePolicy.withholdingTaxRate
    : affiliatePolicy.withholdingTaxRateBeforeChange;
}

/** 셀러가 고를 수 있는 제휴 요율(0, 0.10, 0.15, … 0.80). */
export const affiliateRateOptions: readonly number[] = [
  0,
  ...Array.from(
    { length: Math.round((affiliatePolicy.affiliateRateMax - affiliatePolicy.affiliateRateMin) / affiliatePolicy.affiliateRateStep) + 1 },
    (_, index) => Number((affiliatePolicy.affiliateRateMin + index * affiliatePolicy.affiliateRateStep).toFixed(2)),
  ),
];

/** 0%(미사용) 또는 10%~80% 사이 5% 단위인지 검사한다. */
export function isValidAffiliateRate(rate: number) {
  if (!Number.isFinite(rate) || rate < 0) return false;
  if (rate === 0) return affiliatePolicy.affiliateRateAllowZero;
  if (rate < affiliatePolicy.affiliateRateMin || rate > affiliatePolicy.affiliateRateMax) return false;
  const steps = rate / affiliatePolicy.affiliateRateStep;
  return Math.abs(steps - Math.round(steps)) < 1e-9;
}

export type AffiliateRateChangeError =
  | "rate_out_of_range"
  | "monthly_change_limit"
  | "rate_delta_exceeded";

export type AffiliateRateChangeCheck =
  | { ok: true }
  | { ok: false; error: AffiliateRateChangeError; message: string };

function sameYearMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/**
 * 제휴 요율 변경 규칙 (대표님 확정 사양).
 * - 0% 또는 10~80%·5% 단위만 허용
 * - 변경은 월 1회만
 * - 직전 요율 대비 ±10%p 초과 금지
 */
export function checkAffiliateRateChange(input: {
  currentRate: number;
  nextRate: number;
  lastChangedAt: string | null;
  now?: Date;
}): AffiliateRateChangeCheck {
  const { currentRate, nextRate, lastChangedAt } = input;
  const now = input.now ?? new Date();

  if (!isValidAffiliateRate(nextRate)) {
    return {
      ok: false,
      error: "rate_out_of_range",
      message: "제휴 요율은 0%(미사용) 또는 10%~80%까지 5% 단위로만 정할 수 있습니다.",
    };
  }
  if (nextRate === currentRate) return { ok: true };

  if (lastChangedAt) {
    const changedAt = new Date(lastChangedAt);
    if (!Number.isNaN(changedAt.getTime()) && sameYearMonth(changedAt, now)) {
      return {
        ok: false,
        error: "monthly_change_limit",
        message: "제휴 요율은 월 1회만 바꿀 수 있습니다. 다음 달에 다시 변경해 주세요.",
      };
    }
  }

  if (Math.abs(nextRate - currentRate) > affiliatePolicy.affiliateRateMaxDelta + 1e-9) {
    return {
      ok: false,
      error: "rate_delta_exceeded",
      message: "직전 요율에서 ±10%p를 넘는 변경은 할 수 없습니다. 한 번에 10%p까지만 바꿀 수 있습니다.",
    };
  }
  return { ok: true };
}

export type EarningsBreakdown = {
  /** 구매자 결제액 합계 */
  gross: number;
  /** 플랫폼 수수료 (10%, PG 포함) */
  platformFee: number;
  /** 수수료 차감 후 분배 재원 */
  distributable: number;
  /** 제휴 마케터 지급액 (세전) */
  affiliateGross: number;
  /** 원천징수(2027-01-01 지급분부터 2.2%, 예외 업종 3.3%) */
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
export function calculateEarnings(
  priceKrw: number,
  affiliateRate: number,
  quantity = 1,
  payoutDate?: string | Date | null,
  isException = false,
): EarningsBreakdown {
  const unitPrice = safeInt(priceKrw);
  const rate = Math.min(Math.max(affiliateRate, 0), 1);
  const count = Math.max(1, Math.floor(quantity));
  const gross = unitPrice * count;
  const platformFee = Math.round(unitPrice * affiliatePolicy.platformFeeRate) * count;
  const distributable = gross - platformFee;
  const affiliateGross = Math.round((unitPrice - Math.round(unitPrice * affiliatePolicy.platformFeeRate)) * rate) * count;
  const withholding = Math.floor(affiliateGross * withholdingRateFor(payoutDate, isException));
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

/**
 * 셀러 화면의 실시간 정산 비교표.
 *
 * 판매가(VAT 포함) → 입점 수수료 10%(PG 포함) → 제휴 마케팅 수수료(선택 %).
 * 직접 판매 시 실수령과 제휴 판매 시 실수령, 마케터 실수령(원천징수 2.2% · 2027-01-01 지급분부터, 예외 업종 3.3% 반영)을 함께 계산한다.
 */
export type SettlementComparison = {
  priceKrw: number;
  platformFee: number;
  affiliateRate: number;
  affiliateGross: number;
  affiliateWithholding: number;
  affiliateNet: number;
  sellerNetDirect: number;
  sellerNetAffiliate: number;
  affiliateCost: number;
  vatIncluded: boolean;
};

export function settlementComparison(
  priceKrw: number,
  affiliateRate: number,
  payoutDate?: string | Date | null,
  isException = false,
): SettlementComparison {
  const price = safeInt(priceKrw);
  const rate = isValidAffiliateRate(affiliateRate) ? affiliateRate : 0;
  const platformFee = Math.round(price * affiliatePolicy.platformFeeRate);
  const distributable = price - platformFee;
  const affiliateGross = Math.round(distributable * rate);
  const affiliateWithholding = Math.floor(affiliateGross * withholdingRateFor(payoutDate, isException));
  return {
    priceKrw: price,
    platformFee,
    affiliateRate: rate,
    affiliateGross,
    affiliateWithholding,
    affiliateNet: affiliateGross - affiliateWithholding,
    sellerNetDirect: distributable,
    sellerNetAffiliate: distributable - affiliateGross,
    affiliateCost: affiliateGross,
    vatIncluded: true,
  };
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
  storeHref: string;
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
    storeHref: `/store?product=${product.slug}`,
  }));

export function findAffiliateProduct(slug: string | undefined) {
  if (!slug) return undefined;
  return affiliateProducts.find((product) => product.slug === slug);
}

/** 홍보 문구에 쓰는 제휴 링크 예시. 실제 발급 코드가 들어간다. */
export function buildAffiliateLink(slug: string, code: string) {
  const normalized = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12) || "PARTNER01";
  return `https://bizaito.com/store?product=${slug}&ref=${normalized}`;
}
