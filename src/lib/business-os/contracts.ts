export type ContractStatus = "MOCK" | "LOCAL" | "REMOTE_REQUIRED" | "APPROVAL_REQUIRED";
export type ActionRisk = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ActorRole = "MEMBER" | "BUSINESS" | "PROFESSIONAL" | "PARTNER" | "ADMIN";

export type ActionErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "TENANT_SCOPE_MISMATCH"
  | "VALIDATION_FAILED"
  | "INSUFFICIENT_CREDIT"
  | "APPROVAL_REQUIRED"
  | "DEPENDENCY_UNAVAILABLE"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export type ActionContract = Readonly<{
  name: string;
  domain: string;
  purpose: string;
  input: readonly string[];
  output: readonly string[];
  permissions: readonly ActorRole[];
  tenantScope: "IDENTITY" | "ORGANIZATION" | "CENTER" | "PLATFORM";
  errorStates: readonly ActionErrorCode[];
  loadingState: string;
  status: ContractStatus;
  mockAvailable: boolean;
  approvalRequirement: string | null;
  idempotency: "REQUIRED" | "RECOMMENDED" | "NOT_APPLICABLE";
}>;

const commonErrors = ["UNAUTHENTICATED", "FORBIDDEN", "VALIDATION_FAILED", "INTERNAL_ERROR"] as const;

export const premiumBusinessOsActionContracts = [
  contract("saveBusinessProfile", "BUSINESS", "Save an organization-scoped business profile draft", ["organizationId", "profile", "version"], ["profileId", "version", "updatedAt"], ["BUSINESS", "ADMIN"], "ORGANIZATION", "LOCAL", true, null, "RECOMMENDED"),
  contract("createLead", "CRM", "Create an owner-scoped lead without client-authored ownership", ["organizationId", "contact", "consent", "source"], ["leadId", "status", "createdAt"], ["BUSINESS", "PROFESSIONAL", "PARTNER"], "ORGANIZATION", "LOCAL", true, null, "REQUIRED"),
  contract("runBusinessScan", "INTELLIGENCE", "Produce a reviewable scan from referenced evidence", ["organizationId", "scope", "evidenceIds"], ["scanId", "findings", "confidence", "evidenceIds", "approvalState"], ["BUSINESS", "PROFESSIONAL"], "ORGANIZATION", "MOCK", true, null, "REQUIRED"),
  contract("createOpportunity", "OPPORTUNITY", "Convert an observed need into an owned opportunity", ["organizationId", "needId", "evidenceIds", "attribution"], ["opportunityId", "stage", "owner", "nextAction"], ["BUSINESS", "PROFESSIONAL", "PARTNER"], "ORGANIZATION", "MOCK", true, null, "REQUIRED"),
  contract("createCase", "CONSULTING", "Open a consultation case with explicit fact and inference boundaries", ["organizationId", "customerId", "consent", "facts", "inferences"], ["caseId", "status", "followUpTaskId"], ["PROFESSIONAL"], "ORGANIZATION", "MOCK", true, null, "REQUIRED"),
  contract("generateProposal", "DEAL_ROOM", "Generate a non-binding proposal draft for human review", ["caseId", "serviceId", "scope", "evidenceIds"], ["proposalId", "version", "reviewState"], ["BUSINESS", "PROFESSIONAL"], "ORGANIZATION", "MOCK", true, "Human approval before external delivery", "REQUIRED"),
  contract("createAgreement", "AGREEMENT", "Create a versioned agreement draft", ["proposalId", "parties", "terms", "templateVersion"], ["agreementId", "version", "status"], ["BUSINESS", "PROFESSIONAL", "PARTNER"], "ORGANIZATION", "MOCK", true, "Legal/human approval before signature", "REQUIRED"),
  contract("createOrder", "ORDER", "Create an immutable commercial order snapshot", ["agreementId", "catalogItemId", "priceSnapshot", "taxSnapshot"], ["orderId", "status", "total"], ["BUSINESS", "MEMBER"], "ORGANIZATION", "MOCK", true, "Remote transaction schema approval", "REQUIRED"),
  contract("requestPayment", "PAYMENT", "Request a provider-neutral payment session", ["orderId", "amount", "currency", "returnUrls"], ["paymentIntentId", "status", "providerRedirect"], ["BUSINESS", "MEMBER"], "ORGANIZATION", "APPROVAL_REQUIRED", false, "Provider credentials, remote ledger, and real payment approval", "REQUIRED"),
  contract("getSettlement", "SETTLEMENT", "Read a reconciliation-backed settlement statement", ["settlementId", "organizationId"], ["statement", "allocations", "adjustments", "evidenceIds"], ["BUSINESS", "PROFESSIONAL", "PARTNER", "ADMIN"], "ORGANIZATION", "REMOTE_REQUIRED", true, "Remote ledger and least-privilege policy approval", "NOT_APPLICABLE"),
  contract("runBrainCommand", "BRAIN", "Route a read/analyze/summarize task through approved local agents", ["actor", "command", "contextRefs", "approvalPolicy"], ["taskId", "events", "result", "confidence", "evidenceIds"], ["BUSINESS", "PROFESSIONAL", "PARTNER", "ADMIN"], "ORGANIZATION", "MOCK", true, null, "REQUIRED"),
] as const satisfies readonly ActionContract[];

function contract(
  name: string,
  domain: string,
  purpose: string,
  input: readonly string[],
  output: readonly string[],
  permissions: readonly ActorRole[],
  tenantScope: ActionContract["tenantScope"],
  status: ContractStatus,
  mockAvailable: boolean,
  approvalRequirement: string | null,
  idempotency: ActionContract["idempotency"],
): ActionContract {
  return {
    name,
    domain,
    purpose,
    input,
    output,
    permissions,
    tenantScope,
    errorStates: [...commonErrors, "TENANT_SCOPE_MISMATCH", "DEPENDENCY_UNAVAILABLE"],
    loadingState: `${name}:pending`,
    status,
    mockAvailable,
    approvalRequirement,
    idempotency,
  };
}
