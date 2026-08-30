export type HardenedWatchdogSignal = "DUPLICATE_EVENT" | "EXECUTION_LOOP" | "SCOPE_VIOLATION" | "UNEXPECTED_DATA_ACCESS" | "AGENT_CONFLICT" | "EXCESSIVE_NOTIFICATION" | "LATENCY" | "REPEATED_FAILURE" | "COST_VIOLATION" | "CROSS_CHECK_BYPASS";

export function inspectExecutionSignals(input: Readonly<{ duplicateEvent?: boolean; loopCount?: number; scopeViolation?: boolean; unexpectedDataAccess?: boolean; agentConflict?: boolean; notificationCount?: number; latencyMs?: number; failures?: number; estimatedCost?: number; crossCheckBypassed?: boolean }>) {
  const signals: HardenedWatchdogSignal[] = [];
  if (input.duplicateEvent) signals.push("DUPLICATE_EVENT");
  if ((input.loopCount ?? 0) > 1) signals.push("EXECUTION_LOOP");
  if (input.scopeViolation) signals.push("SCOPE_VIOLATION");
  if (input.unexpectedDataAccess) signals.push("UNEXPECTED_DATA_ACCESS");
  if (input.agentConflict) signals.push("AGENT_CONFLICT");
  if ((input.notificationCount ?? 0) > 10) signals.push("EXCESSIVE_NOTIFICATION");
  if ((input.latencyMs ?? 0) > 5000) signals.push("LATENCY");
  if ((input.failures ?? 0) >= 3) signals.push("REPEATED_FAILURE");
  if ((input.estimatedCost ?? 0) > 0) signals.push("COST_VIOLATION");
  if (input.crossCheckBypassed) signals.push("CROSS_CHECK_BYPASS");
  const failClosed = signals.some((signal) => ["EXECUTION_LOOP", "SCOPE_VIOLATION", "UNEXPECTED_DATA_ACCESS", "COST_VIOLATION", "CROSS_CHECK_BYPASS"].includes(signal));
  return { signals: [...new Set(signals)], requiresReview: signals.length > 0, failClosed } as const;
}
