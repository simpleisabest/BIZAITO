import { reporterGradePolicy, rewardPolicy, type ReporterGrade } from "./policy.ts";

export type ReporterRewardInput = Readonly<{ reporterId: string; grade: ReporterGrade; performanceScore: number; rewardPoolMinor: bigint }>;
export type ReporterRewardResult = Readonly<{ reporterId: string; grade: ReporterGrade; gradeMultiplierBps: number; performanceScore: number; weightedScoreBps: bigint; rewardPoolMinor: bigint; calculatedRewardMinor: bigint; policyVersion: string; policyMode: "PERFORMANCE_REWARD" }>;

export function calculateWeightedScore(performanceScore: number, grade: ReporterGrade) { return BigInt(Math.max(0, Math.round(performanceScore))) * BigInt(reporterGradePolicy[grade].multiplierBps); }
export function allocateReporterRewards(inputs: readonly ReporterRewardInput[]) {
  const total = inputs.reduce((sum, item) => sum + calculateWeightedScore(item.performanceScore, item.grade), BigInt(0));
  return inputs.map((item) => { const weighted = calculateWeightedScore(item.performanceScore, item.grade); const numerator = item.rewardPoolMinor * weighted; const reward = total === BigInt(0) ? BigInt(0) : (numerator + total / BigInt(2)) / total; return { reporterId: item.reporterId, grade: item.grade, gradeMultiplierBps: reporterGradePolicy[item.grade].multiplierBps, performanceScore: Math.max(0, Math.round(item.performanceScore)), weightedScoreBps: weighted, rewardPoolMinor: item.rewardPoolMinor, calculatedRewardMinor: reward, policyVersion: rewardPolicy.version, policyMode: rewardPolicy.mode }; });
}
