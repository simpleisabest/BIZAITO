export type ConsentDecisionInput = Readonly<{
  accountStatus: string | null;
  configurationReady: boolean;
  requiredConsentCurrent: boolean;
  reconsentRequired: boolean;
}>;

export type MemberConsentDecision =
  | Readonly<{ status: "active" }>
  | Readonly<{ status: "consent_required" }>
  | Readonly<{ status: "restricted" }>
  | Readonly<{ status: "configuration_error" }>;

export function evaluateMemberConsentState(
  state: ConsentDecisionInput,
): MemberConsentDecision {
  if (!state.configurationReady) return { status: "configuration_error" };

  if (
    ["suspended", "withdrawal_pending", "withdrawn"].includes(
      state.accountStatus ?? "",
    )
  ) {
    return { status: "restricted" };
  }

  if (
    state.accountStatus === "active" &&
    state.requiredConsentCurrent &&
    !state.reconsentRequired
  ) {
    return { status: "active" };
  }

  return { status: "consent_required" };
}
