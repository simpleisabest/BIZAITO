export const failSafeProhibitions = ["data_delete", "permission_expand", "payment_finalize", "settlement_finalize", "account_permanent_suspend", "center_close"] as const;

export function failSafeDecision(error: unknown) {
  return { state: "HUMAN_REVIEW" as const, actionBlocked: true, reason: error instanceof Error ? error.message : "Agent execution failed." };
}
