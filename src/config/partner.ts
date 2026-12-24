/**
 * BIZAITO 스토어 파트너 프로그램 정본 (판매자·마케터 포털 `/store/partner`).
 *
 * 2026-12-12 대표님 확정 사항
 * - 한국형 클릭뱅크(ClickBank) 방식의 **3자 분배**: 구매자 → BIZAITO(플랫폼) → 판매자 + 마케터.
 * - 제휴 보상은 **1단계 단일 보상만** 인정한다. 내가 소개한 구매에만 보상하고,
 *   파트너가 데려온 파트너의 실적을 다시 나누지 않는다(방문판매법·다단계 리스크 0).
 * - 상품별 보상률은 **20%~50%** 안에서만 정한다. 이 범위를 벗어난 요율은 화면·정산 모두 거부한다.
 * - 개인 마케터 지급액에는 원천징수를 적용한다. 2027-01-01 지급분부터 소득세법 개정(법률 제22151호)으로
 *   3.3% → 2.2%, 의료보건·보험모집인·방문판매원·음료배달 등 예외 업종은 3.3% 유지.
 *   사업자 판매자는 세금계산서로 정산한다.
 *
 * 이 파일은 파트너 포털·정산 요약·테스트가 함께 참조하는 단일 출처다.
 * 화면에 숫자를 직접 쓰지 않고 항상 여기의 값과 함수를 쓴다.
 */
import { storeListings, type StoreListing } from "./store-catalog";
import {
  buildPartnerLink as buildHopLink,
  isValidPartnerCode,
  normalizePartnerCode,
} from "../lib/partner/hoplink";

export { isValidPartnerCode, normalizePartnerCode };

export const partnerProgram = {
  /** 단일 단계만 허용(2단계 이상 금지). */
  tierCount: 1,
  /** 상품별 보상률 하한·상한. */
  rateMin: 0.2,
  rateMax: 0.5,
  /** 보상률은 5% 단위로만 고른다. */
  rateStep: 0.05,
  /** 플랫폼 수수료(결제 수수료 포함). 분배 재원을 만들 때만 내부에서 쓴다. */
  platformFeeRate: 0.1,
  /**
   * 개인 마케터 지급액 원천징수 — 2027-01-01 지급분부터 2.2%.
   * (소득세법 개정 · 법률 제22151호) 2026-12-31 이전 지급분은 종전 3.3%.
   */
  withholdingTaxRate: 0.022,
  /** 의료보건·보험모집인·방문판매원·음료배달 등 예외 업종은 3.3% 유지. */
  withholdingTaxRateException: 0.033,
  /** 2026-12-31 이전 지급분의 종전 원천징수율(3.3%). */
  withholdingTaxRateBeforeChange: 0.033,
  /** 환불 대기 기간. 이 기간이 지나야 정산 대상이 된다. */
  refundHoldDaysMin: 7,
  refundHoldDaysMax: 14,
  /** 정산 지급일 안내 문구. 실제 지급은 확인된 정산 내역 기준. */
  payoutSchedule: "구매 확정 후 7~14일 환불 대기 → 매월 10일 지급",
  /** 문의 창구. */
  supportEmail: "support@bizaito.com",
} as const;

/** 파트너 유형 — 개인 마케터 / 사업자 판매자. */
export type PartnerKind = "marketer" | "seller";

export function isPartnerKind(value: unknown): value is PartnerKind {
  return value === "marketer" || value === "seller";
}

/**
 * 상품별 파트너 보상률.
 *
 * 값은 `partnerProgram`의 20~50% 안에서만 정한다. 상품을 추가할 때는
 * 여기에 요율을 적거나, 적지 않으면 아래 `DEFAULT_PARTNER_RATE`(20%)를 쓴다.
 * 판매자(셀러)가 직접 올린 상품은 판매자가 정한 제휴 요율을 20~50%로 맞춘 값이 없으면
 * 파트너 진열에서 제외한다(판매자가 동의하지 않은 보상률을 붙이지 않는다).
 */
export const partnerProductRates: Readonly<Record<string, number>> = {
  "autodb-master": 0.4,
  "autodb-coach": 0.3,
  "autodb-funnel": 0.25,
  "autodb-academy": 0.2,
  "neora-shop-full": 0.25,
  "neora-shop-deposit": 0.25,
  "neora-shop-monthly": 0.2,
  "neora-shop-yearly": 0.25,
  "prime-coding-lab-starter": 0.25,
  "prime-coding-lab-business": 0.2,
  "prime-coding-lab-ai": 0.2,
  "franchise-network-mall": 0.2,
};

export const DEFAULT_PARTNER_RATE = partnerProgram.rateMin;

/** 20~50%·5% 단위인지 검사한다. */
export function isPartnerRate(rate: number) {
  if (!Number.isFinite(rate)) return false;
  if (rate < partnerProgram.rateMin - 1e-9 || rate > partnerProgram.rateMax + 1e-9) return false;
  const steps = rate / partnerProgram.rateStep;
  return Math.abs(steps - Math.round(steps)) < 1e-9;
}

/** 이 상품이 파트너 프로그램에 참여할 수 있는지(요율 포함) 확인한다. */
export function partnerRateFor(slug: string, fallbackRate?: number): number | null {
  const fixed = partnerProductRates[slug];
  if (fixed !== undefined) return isPartnerRate(fixed) ? fixed : null;
  if (fallbackRate === undefined) return DEFAULT_PARTNER_RATE;
  return isPartnerRate(fallbackRate) ? fallbackRate : null;
}

export type PartnerProduct = {
  slug: string;
  name: string;
  summary: string;
  category: StoreListing["category"];
  priceKrw: number;
  listPriceKrw?: number;
  /** 파트너 보상률(0.2~0.5). */
  rate: number;
  /** 1건 판매 시 마케터 실수령(원천징수 반영). */
  rewardNetKrw: number;
  thumbnail?: string;
  /** 파트너가 소개할 때 여는 주소(상품 상세). */
  href: string;
};

/** 정산 재원 분해 — 파트너 포털·정산 요약이 같은 계산을 쓰도록 한 곳에 둔다. */
export type PartnerSettlement = {
  amountKrw: number;
  supplyKrw: number;
  vatKrw: number;
  platformFeeKrw: number;
  distributableKrw: number;
  rewardRate: number;
  rewardGrossKrw: number;
  withholdingKrw: number;
  rewardNetKrw: number;
  sellerNetKrw: number;
};

function safeInt(value: number) {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value);
}

/** 1건 판매 기준 3자 분배. 모든 금액은 VAT 포함 결제액에서 계산한다. */
/**
 * 지급일(payoutDate) 기준 개인 마케터 원천징수율.
 * 2027-01-01 지급분부터 2.2%(법률 제22151호), 그 전 3.3%, 예외 업종은 3.3% 유지.
 */
export function partnerWithholdingRateFor(payoutDate?: string | Date | null, isException = false): number {
  if (isException) return partnerProgram.withholdingTaxRateException;
  if (payoutDate === undefined || payoutDate === null) return partnerProgram.withholdingTaxRate;
  const ms = typeof payoutDate === "string" ? Date.parse(payoutDate) : payoutDate.getTime();
  if (!Number.isFinite(ms)) return partnerProgram.withholdingTaxRate;
  return ms >= Date.parse("2027-01-01T00:00:00+09:00")
    ? partnerProgram.withholdingTaxRate
    : partnerProgram.withholdingTaxRateBeforeChange;
}

export function partnerSettlement(
  amountKrw: number,
  rate: number,
  payoutDate?: string | Date | null,
  isException = false,
): PartnerSettlement {
  const amount = safeInt(amountKrw);
  const rewardRate = isPartnerRate(rate) ? rate : 0;
  const supplyKrw = Math.round(amount / 1.1);
  const vatKrw = amount - supplyKrw;
  const platformFeeKrw = Math.round(amount * partnerProgram.platformFeeRate);
  const distributableKrw = amount - platformFeeKrw;
  const rewardGrossKrw = Math.round(distributableKrw * rewardRate);
  const withholdingKrw = Math.floor(rewardGrossKrw * partnerWithholdingRateFor(payoutDate, isException));
  return {
    amountKrw: amount,
    supplyKrw,
    vatKrw,
    platformFeeKrw,
    distributableKrw,
    rewardRate,
    rewardGrossKrw,
    withholdingKrw,
    rewardNetKrw: rewardGrossKrw - withholdingKrw,
    sellerNetKrw: distributableKrw - rewardGrossKrw,
  };
}

/** 파트너 포털에 진열할 상품 — 결제가 열린 내부 상품만. */
export const partnerProducts: readonly PartnerProduct[] = storeListings
  .filter(
    (listing) =>
      listing.status === "live" &&
      listing.linkKind === "internal" &&
      listing.price.kind === "paid" &&
      listing.purchaseMode !== "inquiry",
  )
  .flatMap((listing) => {
    const rate = partnerRateFor(listing.slug);
    if (rate === null || listing.price.kind !== "paid") return [];
    const settlement = partnerSettlement(listing.price.priceKrw, rate);
    return [
      {
        slug: listing.slug,
        name: listing.name,
        summary: listing.summary,
        category: listing.category,
        priceKrw: listing.price.priceKrw,
        listPriceKrw: listing.listPriceKrw,
        rate,
        rewardNetKrw: settlement.rewardNetKrw,
        thumbnail: listing.thumbnail,
        href: `/store/${listing.slug}`,
      },
    ];
  });

export function findPartnerProduct(slug: string | undefined) {
  if (!slug) return undefined;
  return partnerProducts.find((product) => product.slug === slug);
}

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** 이름·이메일에서 사람이 읽을 수 있는 기본 코드를 만든다(중복이면 뒤에 숫자를 붙인다). */
export function suggestPartnerCode(seed: string) {
  const base = seed
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
  const body = base.length >= 4 ? base : `BZ${base.padEnd(4, "0")}`;
  let tail = "";
  const bytes = new Uint8Array(3);
  globalThis.crypto.getRandomValues(bytes);
  for (const byte of bytes) tail += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  return `${body.slice(0, 6)}${tail}`.slice(0, 12);
}

/** 제휴 링크 — 파트너 코드가 없으면 빈 문자열(상품이 없을 때의 기본 상품으로 보정). */
export function buildPartnerLink(slug: string, code: string) {
  const normalized = normalizePartnerCode(code);
  const product = slug || partnerProducts[0]?.slug || "";
  if (!normalized || !product) return "";
  return buildHopLink(product, normalized);
}

/** 화면 표기용 퍼센트. */
export function formatPartnerRate(rate: number) {
  const percent = Math.round(rate * 100);
  return `${percent}%`;
}

export function formatWon(value: number) {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

/** YYYY-MM (한국 시간 기준). 정산 요약의 월 키. */
export function monthKey(date: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value ?? "1970";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  return `${year}-${month}`;
}

export function isValidMonthKey(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

/** ISO 시각을 한국 시간 기준 YYYY-MM으로 바꾼다(월 경계 보정). */
export function kstMonthOf(iso: string | null | undefined) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return monthKey(date);
}

export function monthLabel(key: string) {
  const [year, month] = key.split("-");
  return `${year}년 ${Number(month)}월`;
}

/** 최근 12개월 키(최신이 앞). */
export function recentMonthKeys(now: Date = new Date(), count = 12) {
  const current = monthKey(now);
  const [year, month] = current.split("-").map(Number);
  const keys: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const date = new Date(Date.UTC(year, month - 1 - index, 1));
    keys.push(`${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  return keys;
}
