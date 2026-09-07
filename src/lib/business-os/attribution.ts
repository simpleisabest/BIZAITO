export type AttributionSource = "DIRECT" | "PROFESSIONAL" | "CONNECTOR" | "PARTNER" | "CREATOR";
export type AttributionStage = "FIRST_TOUCH" | "LAST_TOUCH" | "BUSINESS_SCAN" | "LEAD" | "OPPORTUNITY" | "CONSULTATION" | "PROPOSAL" | "TRANSACTION";

export type AttributionEvent = Readonly<{
  eventId: string;
  subjectId: string;
  source: AttributionSource;
  contributorId: string | null;
  contentId: string | null;
  campaignId: string | null;
  stage: AttributionStage;
  occurredAt: string;
  evidenceId: string;
  rewardStatus: "NOT_ELIGIBLE" | "PENDING_REVIEW" | "APPROVED" | "REJECTED";
  policyVersion: string;
}>;

export function buildAttributionTimeline(events: readonly AttributionEvent[]) {
  return [...events].sort((a, b) => Date.parse(a.occurredAt) - Date.parse(b.occurredAt) || a.eventId.localeCompare(b.eventId));
}

export const attributionRevenueBoundary = Object.freeze({
  subscriptionRevenueShare: false,
  creditTopUpRevenueShare: false,
  referralReward: "SEPARATE_ONE_TIME_POLICY",
  transactionContribution: "SEPARATE_EVIDENCE_REVIEW",
});
