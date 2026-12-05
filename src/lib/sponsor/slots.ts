import type { SponsorSlot } from "./contracts";
import { company } from "@/config/company";
import { cloudtemReferralUrl } from "@/config/family-sites";

/**
 * BIZAITO가 실제로 파는 1개월 스폰서 자리.
 *
 * - 기본 최저 입찰가(reservePriceKrw)는 "이 금액 아래로는 팔지 않는다"는 바닥값이다.
 *   운영 중에는 관리자 화면에서 슬롯별로 바꿀 수 있고, 바꾼 값은 DB(sponsor_slot_settings)에 남는다.
 * - 유효 입찰이 없는 달에는 houseAd가 그 자리를 채운다. 빈칸으로 두지 않는다.
 * - 슬롯을 늘리거나 줄일 때는 이 배열만 고치면 화면·API·정산이 함께 따라온다.
 */
export const sponsorSlots: readonly SponsorSlot[] = [
  {
    id: "home-hero",
    site: "BIZAITO",
    name: "홈 상단 스폰서 배너",
    placement: "bizaito.com 홈 첫 화면 상단",
    description: "AI·SaaS 마켓에 관심 있는 방문자가 가장 먼저 보는 자리입니다. 1개월 단독 노출.",
    reservePriceKrw: 100_000,
    estimatedMonthlyViews: 30_000,
    houseAd: {
      serviceName: "오토디비 마스터",
      label: "BIZAITO 자체 광고",
      title: "오토디비 마스터 · 무인 고객 DB 구축 가이드",
      body: "광고비 없이 잠재고객 DB를 모으고 자동으로 후속 안내까지 보내는 방법을 정리한 전자책입니다.",
      href: company.kakaoChannelUrl,
      affiliate: false,
    },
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
    houseAd: {
      serviceName: "클라우드템",
      label: "BIZAITO 제휴 광고",
      title: "클라우드템 AI 쇼핑몰 · 상품등록과 홍보를 AI가 대신",
      body: "상품 등록부터 상세페이지·홍보 문구까지 AI가 만들어 주는 쇼핑몰. 무료로 시작할 수 있습니다.",
      href: cloudtemReferralUrl,
      affiliate: true,
    },
    enabled: true,
  },
  {
    id: "market-top",
    site: "BIZAITO",
    name: "SaaS 마켓 상단 스폰서",
    placement: "bizaito.com/market 목록 상단",
    description: "SaaS를 찾거나 등록하려는 사업자가 모이는 자리입니다. 1개월 단독 노출.",
    reservePriceKrw: 100_000,
    estimatedMonthlyViews: 12_000,
    houseAd: {
      serviceName: "클라우드템",
      label: "BIZAITO 제휴 광고",
      title: "클라우드템 AI 쇼핑몰 · 상품등록과 홍보를 AI가 대신",
      body: "상품 등록부터 상세페이지·홍보 문구까지 AI가 만들어 주는 쇼핑몰. 무료로 시작할 수 있습니다.",
      href: cloudtemReferralUrl,
      affiliate: true,
    },
    enabled: true,
  },
] as const;

export function findSponsorSlot(slotId: string): SponsorSlot | null {
  return sponsorSlots.find((slot) => slot.id === slotId && slot.enabled) ?? null;
}

export function isSponsorSlotId(value: string): boolean {
  return sponsorSlots.some((slot) => slot.id === value);
}
