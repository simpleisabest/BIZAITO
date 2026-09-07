import { step4ActionIds, type Step4ActionId } from "../contracts/step4-contracts.ts";
import type { ActionResult } from "../errors/action-error.ts";
import type { Step4ExecutionContext, Step4Input, Step4Output } from "./types.ts";
import { executeLocalAction } from "./local.ts";

export type MoneyLoopRun = Readonly<{
  status: "COMPLETED_LOCAL_MOCK" | "BROKEN";
  steps: readonly Readonly<{ actionId: Step4ActionId; result: ActionResult<Step4Output> }>[];
  brokenAt: Step4ActionId | null;
  remoteMutations: 0;
  externalCalls: 0;
  realPayments: 0;
  realSettlements: 0;
}>;

export function runLocalMoneyLoop(seed: Step4Input, context: Step4ExecutionContext): MoneyLoopRun {
  const steps: Array<Readonly<{ actionId: Step4ActionId; result: ActionResult<Step4Output> }>> = [];
  let referenceId = seed.referenceId;
  for (const actionId of step4ActionIds) {
    const result = executeLocalAction(actionId, { ...seed, referenceId }, context);
    steps.push({ actionId, result });
    if (!result.ok) return { status: "BROKEN", steps, brokenAt: actionId, remoteMutations: 0, externalCalls: 0, realPayments: 0, realSettlements: 0 };
    referenceId = result.data.nextReferenceId;
  }
  return { status: "COMPLETED_LOCAL_MOCK", steps, brokenAt: null, remoteMutations: 0, externalCalls: 0, realPayments: 0, realSettlements: 0 };
}
