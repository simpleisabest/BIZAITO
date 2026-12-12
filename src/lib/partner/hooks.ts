/**
 * 스토어 결제 흐름에서 파트너 추천 기록을 남기는 얇은 연결부.
 *
 * 왜 나눠 두는가
 * - 추천 기록은 결제·다운로드를 막지 않는다. 저장소(D1)에 닿지 못하면 조용히 넘어간다.
 * - 저장소 모듈은 서버 전용이라, 결제 도메인 테스트(node)에서는 불러오지 않도록
 *   동적 import로 감싼다.
 */
import { normalizePartnerCode, partnerRateFor } from "../../config/partner";

export type ReferralInput = {
  code: string;
  orderNo: string;
  productSlug: string | null;
  amountKrw: number;
  rewardRate: number;
};

export async function recordPartnerReferralSafe(input: ReferralInput): Promise<boolean> {
  try {
    const module = await import("./store");
    return await module.recordPartnerReferral(input);
  } catch {
    return false;
  }
}

export async function markPartnerReferralPaidSafe(orderNo: string, paidAt: string): Promise<void> {
  try {
    const module = await import("./store");
    await module.markPartnerReferralPaid(orderNo, paidAt);
  } catch {
    // 정산 표시는 결제를 막지 않는다.
  }
}

export async function markPartnerReferralCancelledSafe(orderNo: string): Promise<void> {
  try {
    const module = await import("./store");
    await module.markPartnerReferralCancelled(orderNo);
  } catch {
    // 취소 표시는 결제를 막지 않는다.
  }
}

/** 주문 항목들을 파트너 추천 기록으로 남긴다(코드가 없으면 아무것도 하지 않는다). */
export async function recordOrderReferrals(input: {
  partnerRef?: string | null;
  orderNo: string;
  isTest: boolean;
  items: readonly { slug: string; amountKrw: number }[];
}) {
  const code = normalizePartnerCode(input.partnerRef);
  if (code.length < 4 || input.isTest) return;
  for (const [index, item] of input.items.entries()) {
    const rate = partnerRateFor(item.slug);
    if (rate === null) continue;
    await recordPartnerReferralSafe({
      amountKrw: item.amountKrw,
      code,
      orderNo: index === 0 ? input.orderNo : `${input.orderNo}-${index + 1}`,
      productSlug: item.slug,
      rewardRate: rate,
    });
  }
}
