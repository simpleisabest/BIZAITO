export const reporterGradePolicy = {
  STARTER: { multiplierBps: 100, label: "STARTER" },
  ACTIVE: { multiplierBps: 120, label: "ACTIVE" },
  PRO: { multiplierBps: 150, label: "PRO" },
  EXPERT: { multiplierBps: 180, label: "EXPERT" },
  MASTER: { multiplierBps: 220, label: "MASTER" },
} as const;
export type ReporterGrade = keyof typeof reporterGradePolicy;

export const performanceWeights = { contentQuality: 30, searchTraffic: 25, engagement: 20, consistency: 10, editorialReview: 10, policyCompliance: 5 } as const;
export const rewardPolicy = { version: "REPORTER_REWARD_V1", mode: "PERFORMANCE_REWARD" as const, rounding: "HALF_UP" as const, adRevenueShareEnabled: false };
export const promotionPolicy = { version: "REPORTER_PROMOTION_V1", minimumActivityDays: 30, minimumApprovedArticles: 10, minimumQualityScore: 80, minimumSearchPerformance: 70, minimumPolicyCompliance: 95, maximumCorrectionRate: 5 } as const;
export type PolicyMode = "PERFORMANCE_REWARD" | "GOOGLE_APPROVED_REVENUE_SHARE" | "ADSENSE_FOR_PLATFORMS";

export type PerformanceInputs = Readonly<{ contentQuality: number; searchTraffic: number; engagement: number; consistency: number; editorialReview: number; policyCompliance: number }>;
export function calculatePerformanceScore(input: PerformanceInputs) {
  return Math.round(input.contentQuality * performanceWeights.contentQuality / 100 + input.searchTraffic * performanceWeights.searchTraffic / 100 + input.engagement * performanceWeights.engagement / 100 + input.consistency * performanceWeights.consistency / 100 + input.editorialReview * performanceWeights.editorialReview / 100 + input.policyCompliance * performanceWeights.policyCompliance / 100);
}

export type QualitySignals = Readonly<{ duplicate: boolean; thinContent: boolean; keywordStuffing: boolean; fakeSource: boolean; fakeStatistic: boolean; aiSpam: boolean; policyViolation: boolean; correctionFrequency: number }>;
export function qualityProtection(signals: QualitySignals) {
  const risk = signals.duplicate || signals.thinContent || signals.keywordStuffing || signals.fakeSource || signals.fakeStatistic || signals.aiSpam || signals.policyViolation;
  return { status: risk ? "REVIEW_REQUIRED" as const : "CLEAR" as const, scoreHold: risk, rewardHold: risk || signals.correctionFrequency > promotionPolicy.maximumCorrectionRate };
}

export function recommendPromotion(input: Readonly<{ grade: ReporterGrade; activityDays: number; approvedArticles: number; qualityScore: number; searchPerformance: number; policyCompliance: number; correctionRate: number }>) {
  const next: Partial<Record<ReporterGrade, ReporterGrade>> = { STARTER: "ACTIVE", ACTIVE: "PRO", PRO: "EXPERT", EXPERT: "MASTER" };
  const candidate = next[input.grade];
  const eligible = Boolean(candidate && input.activityDays >= promotionPolicy.minimumActivityDays && input.approvedArticles >= promotionPolicy.minimumApprovedArticles && input.qualityScore >= promotionPolicy.minimumQualityScore && input.searchPerformance >= promotionPolicy.minimumSearchPerformance && input.policyCompliance >= promotionPolicy.minimumPolicyCompliance && input.correctionRate <= promotionPolicy.maximumCorrectionRate);
  return { status: eligible ? "PROMOTION_RECOMMENDED" as const : "NO_CHANGE" as const, recommendedGrade: eligible ? candidate! : input.grade, requiresHumanApproval: eligible };
}
