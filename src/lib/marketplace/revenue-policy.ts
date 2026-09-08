export const CREATOR_RATE_OPTIONS = [70, 60, 50, 40, 30, 20] as const;
export const CREATOR_RATE_MIN = 20;
export const CREATOR_RATE_MAX = 70;
export const CREATOR_RATE_STEP = 10;

export type CreatorRate = (typeof CREATOR_RATE_OPTIONS)[number];
export type RevenueType = "SELLER" | "CREATOR" | "PARTNER" | "CENTER" | "CENTER_INTRODUCER" | "REFERRAL" | "HQ";
export type Allocation = { revenueType: RevenueType; basisPoints: number; amountWon: number };
export type AllocationPreview = { status: "VALID" | "INVALID" | "POLICY_GAP"; totalBasisPoints: number; allocations: Allocation[]; reason?: string };

export const creatorStrategies = [
  { rate: 70, label: "수익 우선", description: "제작자 귀속을 높게 유지합니다." },
  { rate: 50, label: "균형형", description: "제작자와 판매 파트너의 몫을 균형 있게 배분합니다." },
  { rate: 30, label: "판매 확대형", description: "판매 파트너의 인센티브를 확대합니다." },
  { rate: 20, label: "박리다매형", description: "정책상 최저 제작자 요율로 판매 확장을 시험합니다." },
] as const;

function amountFor(priceWon: number, basisPoints: number) { return Math.round((priceWon * basisPoints) / 10_000); }

export function validateAllocation(priceWon: number, rates: Array<{ revenueType: RevenueType; basisPoints: number }>): AllocationPreview {
  if (!Number.isSafeInteger(priceWon) || priceWon < 0) return { status: "INVALID", totalBasisPoints: 0, allocations: [], reason: "INVALID_PRICE" };
  if (rates.some((rate) => !Number.isInteger(rate.basisPoints) || rate.basisPoints < 0)) return { status: "INVALID", totalBasisPoints: 0, allocations: [], reason: "INVALID_RATE" };
  const totalBasisPoints = rates.reduce((sum, rate) => sum + rate.basisPoints, 0);
  const allocations = rates.map((rate) => ({ ...rate, amountWon: amountFor(priceWon, rate.basisPoints) }));
  return { status: totalBasisPoints === 10_000 ? "VALID" : "INVALID", totalBasisPoints, allocations, reason: totalBasisPoints === 10_000 ? undefined : "TOTAL_MUST_EQUAL_100_PERCENT" };
}

export function previewCreatorPartnerStrategy(priceWon: number, creatorRate: CreatorRate) {
  if (!CREATOR_RATE_OPTIONS.includes(creatorRate)) return { status: "INVALID", totalBasisPoints: 0, allocations: [], reason: "CREATOR_RATE_OUT_OF_POLICY" } satisfies AllocationPreview;
  return validateAllocation(priceWon, [
    { revenueType: "CREATOR", basisPoints: creatorRate * 100 },
    { revenueType: "PARTNER", basisPoints: (100 - creatorRate) * 100 },
  ]);
}

export function previewHqCenterPolicy(priceWon: number) {
  return validateAllocation(priceWon, [
    { revenueType: "CENTER", basisPoints: 7_000 },
    { revenueType: "CENTER_INTRODUCER", basisPoints: 1_000 },
    { revenueType: "HQ", basisPoints: 2_000 },
  ]);
}

export type SimulationInput = { channel: "HQ_DIRECT" | "CENTER" | "PARTNER"; creatorType: "INTERNAL" | "EXTERNAL"; creatorRate: CreatorRate; hasReferral: boolean };

export function simulateRevenuePolicy(priceWon: number, input: SimulationInput): AllocationPreview {
  if (input.channel === "PARTNER" && !input.hasReferral) return previewCreatorPartnerStrategy(priceWon, input.creatorRate);
  return { status: "POLICY_GAP", totalBasisPoints: 0, allocations: [], reason: `${input.channel}_${input.creatorType}_${input.hasReferral ? "WITH" : "WITHOUT"}_REFERRAL_NOT_APPROVED` };
}

export function buildRequiredSimulationMatrix(priceWon = 100_000) {
  const channels: SimulationInput["channel"][] = ["HQ_DIRECT", "CENTER", "PARTNER"];
  const creatorTypes: SimulationInput["creatorType"][] = ["INTERNAL", "EXTERNAL"];
  return CREATOR_RATE_OPTIONS.flatMap((creatorRate) => channels.flatMap((channel) => creatorTypes.flatMap((creatorType) => [false, true].map((hasReferral) => ({ input: { channel, creatorType, creatorRate, hasReferral } satisfies SimulationInput, result: simulateRevenuePolicy(priceWon, { channel, creatorType, creatorRate, hasReferral }) })))));
}

export type RefundAdjustmentStatus = "PENDING_REVERSAL" | "REVERSED_BEFORE_PAYOUT" | "RECOVERY_REQUIRED" | "OFFSET_PENDING" | "MANUAL_REVIEW";

export function refundAdjustmentStatus(input: { payoutCompleted: boolean; recoverableBalance: boolean; partialRefund: boolean }): RefundAdjustmentStatus {
  if (input.partialRefund) return "MANUAL_REVIEW";
  if (!input.payoutCompleted) return "REVERSED_BEFORE_PAYOUT";
  return input.recoverableBalance ? "RECOVERY_REQUIRED" : "OFFSET_PENDING";
}
