import type { InternalEvent } from "./workforce-types.ts";

const escalatable = new Set(["CRITICAL", "HIGH"]);

export function shouldEscalateToChief(event: InternalEvent, signals: Readonly<{ repeatedWarning?: boolean; policyViolation?: boolean; agentConflict?: boolean; automationBlocked?: boolean }> = {}) {
  return escalatable.has(event.severity) || signals.repeatedWarning === true || signals.policyViolation === true || signals.agentConflict === true || signals.automationBlocked === true;
}

export const chiefBriefFields = ["WHAT_HAPPENED", "WHY_FLAGGED", "EVIDENCE_REFERENCES", "AGENTS_INVOLVED", "RISK", "CURRENT_PROTECTION", "RECOMMENDED_ACTION", "HUMAN_DECISION_REQUIRED"] as const;
