import type { AgentAuditRecord, InternalEvent } from "./workforce-types.ts";

export function createInternalEvent(input: InternalEvent): InternalEvent {
  return { ...input, metadataReference: input.metadataReference ?? null };
}

export function createAgentAuditRecord(input: AgentAuditRecord): AgentAuditRecord {
  return { ...input, actionExecuted: input.actionExecuted && !input.humanApprovalRequired };
}

export const sensitivePayloadPolicy = ["raw_password", "raw_biometric", "full_payment_instrument", "unnecessary_personal_data"] as const;
