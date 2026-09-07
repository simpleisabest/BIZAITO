export const actionErrorCodes = [
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "ENTITLEMENT_REQUIRED",
  "TENANT_SCOPE_DENIED",
  "INVALID_INPUT",
  "NOT_FOUND",
  "DEPENDENCY_UNAVAILABLE",
  "APPROVAL_REQUIRED",
  "INSUFFICIENT_CREDIT",
  "TOP_UP_REQUIRED",
  "MOCK_ONLY",
  "REMOTE_REQUIRED",
  "INTERNAL_ERROR",
] as const;

export type ActionErrorCodeV2 = (typeof actionErrorCodes)[number];

export type ActionError = Readonly<{
  code: ActionErrorCodeV2;
  message: string;
  retryable: boolean;
  field?: string;
  approvalBoundary?: string;
}>;

export type ActionResult<T> =
  | Readonly<{ ok: true; data: T; mode: "LOCAL_MOCK"; auditEvent: string }>
  | Readonly<{ ok: false; error: ActionError; mode: "LOCAL_MOCK" }>;

const messages: Record<ActionErrorCodeV2, string> = {
  UNAUTHENTICATED: "Sign-in is required.",
  FORBIDDEN: "The current role cannot perform this action.",
  ENTITLEMENT_REQUIRED: "An active entitlement is required.",
  TENANT_SCOPE_DENIED: "The requested organization is outside the actor tenant scope.",
  INVALID_INPUT: "The request input is invalid.",
  NOT_FOUND: "The requested local fixture was not found.",
  DEPENDENCY_UNAVAILABLE: "A required dependency is unavailable.",
  APPROVAL_REQUIRED: "Human approval is required before this action can continue.",
  INSUFFICIENT_CREDIT: "The available BC balance is insufficient.",
  TOP_UP_REQUIRED: "Additional BC is required; no top-up was performed.",
  MOCK_ONLY: "This action is available only as a clearly labeled local mock.",
  REMOTE_REQUIRED: "Remote persistence is required and has not been authorized.",
  INTERNAL_ERROR: "The action could not be completed.",
};

export function actionFailure(code: ActionErrorCodeV2, options: Partial<Omit<ActionError, "code" | "message">> = {}): ActionResult<never> {
  return { ok: false, mode: "LOCAL_MOCK", error: { code, message: messages[code], retryable: false, ...options } };
}

export function frontendErrorState(error: ActionError): Readonly<{ tone: "WARNING" | "DANGER"; title: string; message: string; fakeSuccessAllowed: false }> {
  return {
    tone: error.code === "INTERNAL_ERROR" || error.code === "FORBIDDEN" ? "DANGER" : "WARNING",
    title: error.code.replaceAll("_", " "),
    message: error.message,
    fakeSuccessAllowed: false,
  };
}
