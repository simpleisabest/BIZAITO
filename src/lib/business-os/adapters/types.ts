import type { ActorRole } from "../contracts.ts";
import type { EvidenceRecord } from "../evidence.ts";
import type { ActionResult } from "../errors/action-error.ts";
import type { Step4ActionId } from "../contracts/step4-contracts.ts";

export type Step4ExecutionContext = Readonly<{
  identityId: string | null;
  organizationId: string | null;
  roles: readonly ActorRole[];
  subscriptionActive: boolean;
  capabilities: readonly string[];
  professionalLicense: Readonly<{ verified: boolean; territories: readonly string[] }> | null;
  country: string;
  contractActive: boolean;
  creditStatus: "AVAILABLE" | "LOW" | "EXHAUSTED" | "NOT_REQUIRED";
  approvals: readonly Step4ActionId[];
}>;

export type Step4Input = Readonly<{
  organizationId: string;
  referenceId: string;
  evidence: readonly EvidenceRecord[];
  businessName?: string;
  command?: string;
  consentReference?: string;
  territory?: string;
  professionalId?: string;
  amount?: number;
  currency?: "KRW";
}>;

export type Step4Output = Readonly<{
  actionId: Step4ActionId;
  recordId: string;
  organizationId: string;
  status: string;
  nextReferenceId: string;
  evidence: readonly EvidenceRecord[];
  payload: Readonly<Record<string, unknown>>;
  source: "BIZAITO_LOCAL_FIXTURE";
  generatedAt: "2026-09-07T00:00:00.000Z";
  isMock: true;
}>;

export interface Step4RealAdapter {
  readonly actionId: Step4ActionId;
  execute(input: Step4Input, context: Step4ExecutionContext): Promise<ActionResult<Step4Output>>;
}

export interface Step4LocalAdapter {
  readonly actionId: Step4ActionId;
  execute(input: Step4Input, context: Step4ExecutionContext): ActionResult<Step4Output>;
}
