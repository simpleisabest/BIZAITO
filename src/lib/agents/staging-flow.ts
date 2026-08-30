import type { PolicyDecision, StagingInternalEvent } from "./staging-contracts.ts";
import { evaluatePolicy } from "./policy-engine.ts";

export type StagingFlowResult = Readonly<{ eventId: string; decision: PolicyDecision; actionExecuted: false; auditRequired: true; costStatus: "ZERO_COST" | "COST_BLOCKED" }>;

export function routeStagingEvent(input: Readonly<{ event: StagingInternalEvent; agentId: string; agentRisk: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"; dataScope: readonly string[]; requestedAction?: string | null; estimatedCost?: number; externalAiRequested?: boolean }>): StagingFlowResult {
  const decision = evaluatePolicy({ event: input.event, agentRisk: input.agentRisk, dataScope: input.dataScope, requestedAction: input.requestedAction, estimatedCost: input.estimatedCost, externalAiRequested: input.externalAiRequested });
  return { eventId: input.event.eventId, decision, actionExecuted: false, auditRequired: true, costStatus: decision === "COST_BLOCKED" ? "COST_BLOCKED" : "ZERO_COST" };
}
