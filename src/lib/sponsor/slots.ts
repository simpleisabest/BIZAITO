import type { SponsorHouseAd, SponsorSlot } from "./contracts";

/**
 * BIZAITO가 실제로 파는 1개월 스폰서 자리.
 *
 * - 기본 최저 입찰가(reservePriceKrw)는 "이 금액 아래로는 팔지 않는다"는 바닥값이다.
 *   운영 중에는 관리자 화면에서 슬롯별로 바꿀 수 있고, 바꾼 값은 DB(sponsor_slot_settings)에 남는다.
 * - 유효 입찰이 없는 달에는 houseAd가 그 자리를 채운다. 빈칸으로 두지 않는다.
 * - 슬롯을 늘리거나 줄일 때는 이 배열만 고치면 화면·API·정산이 함께 따라온다.
 *
 * 2026-12-11 대표님 지시
 * - 클라우드템은 대표님이 투자자인 곳이라 `BIZAITO 제휴 광고` · `제휴(추천) 링크` 표기를
 *   절대 띄우지 않는다. 하우스 배너의 클라우드템 추천 링크도 완전히 걷어냈다.
 * - 광고가 비어 있는 달에는 대표님 자체 서비스(무료 홈페이지 진단) 안내만 제휴 표기 없이 건다.
 */
const selfPromoHouseAd: SponsorHouseAd = {
  serviceName: "BIZAITO",
  label: "BIZAITO",
  title: "우리 홈페이지 무료 진단",
  body: "가입 없이 10초, 검색·AI에 나오고 있는지 몇 점인지 바로 확인합니다.",
  href: "/seo-audit",
  affiliate: false,
};

export const sponsorSlots: readonly SponsorSlot[] = [
  {
    id: "home-hero",
    site: "BIZAITO",
    name: "홈 상단 스폰서 배너",
    placement: "bizaito.com 홈 첫 화면 상단",
    description: "AI·디지털 스토어에 관심 있는 방문자가 가장 먼저 보는 자리입니다. 1개월 단독 노출.",
    reservePriceKrw: 100_000,
    estimatedMonthlyViews: 30_000,
    houseAd: selfPromoHouseAd,
    enabled: true,
  },
  {
    id: "news-top",
    site: "BIZAITO",
    name: "뉴스 상단 스폰서",
    placement: "bizaito.com/news 목록·기사 상단",
    description: "AI·마케팅 뉴스를 읽는 사업자가 매일 지나가는 자리입니다. 1개월 단독 노출.",
    reservePriceKrw: 150_000,
    estimatedMonthlyViews: 40_000,
    houseAd: selfPromoHouseAd,
    enabled: true,
  },
  {
    id: "market-top",
    site: "BIZAITO",
    name: "디지털 스토어 상단 스폰서",
    placement: "bizaito.com/store 목록 상단",
    description: "SaaS를 찾거나 등록하려는 사업자가 모이는 자리입니다. 1개월 단독 노출.",
    reservePriceKrw: 100_000,
    estimatedMonthlyViews: 12_000,
    houseAd: selfPromoHouseAd,
    enabled: true,
  },
] as const;

export function findSponsorSlot(slotId: string): SponsorSlot | null {
  return sponsorSlots.find((slot) => slot.id === slotId && slot.enabled) ?? null;
}

export function isSponsorSlotId(value: string): boolean {
  return sponsorSlots.some((slot) => slot.id === value);
}
