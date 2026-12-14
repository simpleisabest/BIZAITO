/**
 * 스토어 마켓(클릭뱅크형) 진열 계산 — `/store` 전용.
 *
 * 카드에 보이는 숫자는 **설정값·실제 계산값**만 쓴다(지어낸 수치 금지).
 *
 * - 수수료율: `src/config/partner.ts`의 상품별 보상률(20~50%). 파트너 프로그램에
 *   참여하지 않는 상품(무료·외부·상담형)은 요율이 `null`이고 배지도 다르게 보여 준다.
 * - 건당 수익: 같은 파일의 `partnerSettlement`로 실제 분배한 마케터 실수령액.
 * - 인기 지수: 상품 진열표의 `popularity`(0~100). 판매량이 아니라 BIZAITO가 정한
 *   추천 점수이므로 화면에서도 그렇게 설명한다.
 * - 판매 유형: 가격·제공 형태에서 기계적으로 정한다(1회 구매 / 월 정기 / 무료 / 상담).
 *   재결제율 같은 실적 수치는 아직 집계 근거가 없으므로 숫자로 표시하지 않는다.
 *
 * 화면 문구는 `market-copy.ts`에서만 가져온다(30개 언어 확장 대비).
 */
import {
  formatListingPrice,
  matchesPriceFilter,
  searchStoreListings,
  sortStoreListings,
  storeCategories,
  type StoreCategoryId,
  type StoreListing,
  type StoreListingFilters,
  type StoreReviewStats,
  type StoreSort,
} from "./store-catalog";
import { marketCopy, type MarketCopy } from "./market-copy";
import {
  formatPartnerRate,
  partnerProgram,
  partnerRateFor,
  partnerSettlement,
} from "./partner";

/** 판매 유형 키 — 문구는 언어별 사전에서 꺼낸다. */
export type SalesTypeKey = keyof MarketCopy["salesType"];

export type MarketMetrics = {
  /** 파트너 보상률(0.2~0.5). 파트너 프로그램에 없는 상품은 null. */
  rate: number | null;
  /** "수수료 40%" 같은 한 줄(문구 사전 사용). */
  rateLabel: string;
  /** 카드 배지 문구. 요율이 없으면 상품 성격을 대신 적는다. */
  badgeLabel: string;
  badgeTone: "rate" | "muted";
  /** 1건 판매 시 마케터 실수령(원). 요율이 없으면 null. */
  rewardKrw: number | null;
  /** "13,320원" 또는 "—" */
  rewardLabel: string;
  /** 인기 지수(0~100, 설정값). */
  popularity: number;
  /** 판매 유형 키. */
  salesTypeKey: SalesTypeKey;
  /** 판매 유형 한 줄(문구 사전 사용). */
  salesType: string;
  /** 결제 금액 표기. */
  priceLabel: string;
  /** 파트너 링크(홍보 링크)를 만들 수 있는 상품인지. */
  partnerable: boolean;
};

/** 파트너 보상이 실제로 지급되는 상품인지 — `partnerProducts`와 같은 조건. */
export function isPartnerableListing(listing: StoreListing) {
  return (
    listing.status === "live" &&
    listing.linkKind === "internal" &&
    listing.price.kind === "paid" &&
    listing.purchaseMode !== "inquiry" &&
    partnerRateFor(listing.slug) !== null
  );
}

/** 판매 유형 — 가격과 제공 형태에서만 정한다(실적 수치를 만들지 않는다). */
export function salesTypeKeyOf(listing: StoreListing): SalesTypeKey {
  if (listing.price.kind === "free") return "free";
  if (listing.purchaseMode === "inquiry") return "consult";
  if (/월\s*(관리비|정기|구독)|월\s?\d/.test(listing.price.label)) return "monthly";
  if (/연\s*(관리비|정기|구독)/.test(listing.price.label)) return "yearly";
  if (listing.price.kind === "quote") return "quote";
  return "oneTime";
}

export function marketMetrics(listing: StoreListing, copy: MarketCopy = marketCopy("ko")): MarketMetrics {
  const partnerable = isPartnerableListing(listing);
  const rate = partnerable ? partnerRateFor(listing.slug) : null;
  const rewardKrw =
    rate !== null && listing.price.kind === "paid"
      ? partnerSettlement(listing.price.priceKrw, rate).rewardNetKrw
      : null;
  const salesTypeKey = salesTypeKeyOf(listing);
  return {
    rate,
    rateLabel:
      rate === null ? `${copy.card.rateWord} —` : `${copy.card.rateWord} ${formatPartnerRate(rate)}`,
    badgeLabel:
      rate !== null
        ? `${copy.card.rateWord} ${formatPartnerRate(rate)}`
        : listing.price.kind === "free"
          ? copy.card.freeBadge
          : listing.purchaseMode === "inquiry"
            ? copy.card.inquiryBadge
            : copy.card.externalBadge,
    badgeTone: rate !== null ? "rate" : "muted",
    rewardKrw,
    rewardLabel: rewardKrw === null ? "—" : `${rewardKrw.toLocaleString("ko-KR")}원`,
    popularity: listing.popularity,
    salesTypeKey,
    salesType: copy.salesType[salesTypeKey],
    priceLabel: listing.price.kind === "free" ? copy.card.priceFree : formatListingPrice(listing.price),
    partnerable,
  };
}

/** 마켓 정렬 — 추천·인기·최신·후기는 기존 규칙을 그대로 쓰고, 수수료·수익은 여기서 더한다. */
export function sortMarketListings(
  listings: readonly StoreListing[],
  sort: StoreSort,
  reviewStats: StoreReviewStats = {},
) {
  if (sort !== "fee" && sort !== "profit") {
    return sortStoreListings(listings, sort, reviewStats);
  }
  const metrics = new Map(listings.map((listing) => [listing.slug, marketMetrics(listing)]));
  const copy = [...listings];
  copy.sort((a, b) => {
    const left = metrics.get(a.slug) as MarketMetrics;
    const right = metrics.get(b.slug) as MarketMetrics;
    if (sort === "fee") {
      // 요율이 없는 상품(무료·상담·외부)은 항상 뒤로 보낸다.
      const leftRate = left.rate ?? -1;
      const rightRate = right.rate ?? -1;
      return (
        rightRate - leftRate ||
        (right.rewardKrw ?? -1) - (left.rewardKrw ?? -1) ||
        right.popularity - left.popularity ||
        a.name.localeCompare(b.name, "ko")
      );
    }
    return (
      (right.rewardKrw ?? -1) - (left.rewardKrw ?? -1) ||
      (right.rate ?? -1) - (left.rate ?? -1) ||
      right.popularity - left.popularity ||
      a.name.localeCompare(b.name, "ko")
    );
  });
  return copy;
}

/** 검색·가격·카테고리 필터 + 마켓 정렬. */
export function filterMarketListings(
  listings: readonly StoreListing[],
  { query = "", price = "all", category, sort = "recommended", reviewStats }: StoreListingFilters = {},
) {
  const byCategory = category ? listings.filter((listing) => listing.category === category) : listings;
  const byPrice = byCategory.filter((listing) => matchesPriceFilter(listing, price));
  return sortMarketListings(searchStoreListings(byPrice, query), sort, reviewStats);
}

/** 카테고리 안에서 가장 높은 수수료율 — 카테고리 칩에 "최대 40%"를 붙일 때 쓴다. */
export function topRateInCategory(listings: readonly StoreListing[], category: StoreCategoryId) {
  const rates = listings
    .filter((listing) => listing.category === category)
    .map((listing) => marketMetrics(listing).rate)
    .filter((rate): rate is number => rate !== null);
  return rates.length > 0 ? Math.max(...rates) : null;
}

/** 파트너 프로그램 전체 상한 — 머리말 문구에 쓴다. */
export const marketRateRange = {
  min: partnerProgram.rateMin,
  max: partnerProgram.rateMax,
  label: `${formatPartnerRate(partnerProgram.rateMin)}~${formatPartnerRate(partnerProgram.rateMax)}`,
};

export { storeCategories };
