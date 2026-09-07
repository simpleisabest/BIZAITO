export type ValueMetric = "OPPORTUNITY_FOUND" | "TIME_SAVED" | "AGENT_TASK" | "LEAD_CREATED" | "CONTRACT_CONNECTED" | "ATTRIBUTED_REVENUE" | "RECEIVABLE_RECOVERED" | "COST_SAVED" | "REPURCHASE" | "PROBLEM_RESOLVED";

export type ValueLedgerEntry = Readonly<{
  entryId: string;
  organizationId: string;
  metric: ValueMetric;
  value: number;
  unit: "COUNT" | "MINUTE" | "KRW" | "PERCENT";
  evidenceStatus: "ESTIMATED" | "OBSERVED" | "VERIFIED";
  evidenceIds: readonly string[];
  occurredAt: string;
  policyVersion: string;
}>;

export function summarizeVerifiedValue(entries: readonly ValueLedgerEntry[]) {
  return entries.filter((entry) => entry.evidenceStatus === "VERIFIED").reduce<Record<string, number>>((totals, entry) => {
    const key = `${entry.metric}:${entry.unit}`;
    totals[key] = (totals[key] ?? 0) + entry.value;
    return totals;
  }, {});
}
