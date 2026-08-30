export type WatchdogSignal = "REPEATED_FAILURE" | "ABNORMAL_FREQUENCY" | "LOOP_RISK" | "DUPLICATE_EVENT" | "SCOPE_EXCEEDED" | "DATA_ACCESS_ANOMALY" | "NOTIFICATION_FATIGUE" | "LATENCY_ANOMALY" | "RESULT_CONFLICT";

export function inspectAgentHealth(signals: readonly WatchdogSignal[]) {
  const unique = [...new Set(signals)];
  return { healthy: unique.length === 0, signals: unique, requiresReview: unique.length > 0, failClosed: unique.some((signal) => signal === "SCOPE_EXCEEDED" || signal === "DATA_ACCESS_ANOMALY" || signal === "LOOP_RISK") } as const;
}
