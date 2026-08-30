export type CrossCheckRule = Readonly<{ operation: string; workAgent: string; controlAgent: string; auditAgent: string; humanApprovalRequired: boolean }>;

export const crossCheckRules: readonly CrossCheckRule[] = [
  { operation: "payment", workAgent: "payment-anomaly", controlAgent: "accounting-auditor", auditAgent: "payment-auditor", humanApprovalRequired: true },
  { operation: "settlement", workAgent: "settlement-audit", controlAgent: "settlement-auditor", auditAgent: "revenue-split-auditor", humanApprovalRequired: true },
  { operation: "permission_change", workAgent: "security", controlAgent: "access-auditor", auditAgent: "audit-officer", humanApprovalRequired: true },
  { operation: "center_approval", workAgent: "approval", controlAgent: "approval-reviewer", auditAgent: "policy-auditor", humanApprovalRequired: true },
  { operation: "personal_data_export", workAgent: "privacy-access-monitor", controlAgent: "privacy-auditor", auditAgent: "security-officer", humanApprovalRequired: true },
];

export function getCrossCheckRule(operation: string) {
  return crossCheckRules.find((rule) => rule.operation === operation);
}
