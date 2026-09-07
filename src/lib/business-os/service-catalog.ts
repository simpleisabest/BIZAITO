export type ServiceStatus = "DRAFT" | "REVIEW" | "ACTIVE" | "SUSPENDED" | "ARCHIVED";

export type ServiceCatalogItem = Readonly<{
  serviceId: string;
  category: string;
  targetCustomer: readonly string[];
  problem: string;
  need: string;
  solution: string;
  scope: readonly string[];
  providerType: "BIZAITO" | "PROFESSIONAL" | "PARTNER" | "HYBRID";
  professionalType: string | null;
  pricePolicy: Readonly<{ model: "FIXED" | "RANGE" | "QUOTE" | "SUBSCRIPTION"; currency: string; version: string }>;
  duration: string;
  requiredDocuments: readonly string[];
  deliverables: readonly string[];
  contractTemplate: string | null;
  revenuePolicy: string | null;
  marginMetadata: Readonly<{ status: "UNKNOWN" | "ESTIMATED" | "VERIFIED"; policyVersion: string | null }>;
  status: ServiceStatus;
}>;

export const serviceCatalogMock: readonly ServiceCatalogItem[] = [
  {
    serviceId: "svc_business_scan_p1",
    category: "BUSINESS_INTELLIGENCE",
    targetCustomer: ["SMALL_BUSINESS", "GROWTH_COMPANY"],
    problem: "사업 현황과 다음 우선순위를 객관적으로 정리하기 어렵다.",
    need: "근거가 연결된 현황 진단과 실행 순서",
    solution: "Evidence 기반 Business Scan과 사람 검토가 필요한 Next Best Action 초안",
    scope: ["DATA_REVIEW", "SCAN", "OPPORTUNITY_DRAFT", "ACTION_PLAN_DRAFT"],
    providerType: "HYBRID",
    professionalType: "BUSINESS_CONSULTANT",
    pricePolicy: { model: "QUOTE", currency: "KRW", version: "draft-v1" },
    duration: "TBD_AFTER_PILOT",
    requiredDocuments: [],
    deliverables: ["SCAN_DRAFT", "EVIDENCE_INDEX", "NEXT_ACTION_DRAFT"],
    contractTemplate: null,
    revenuePolicy: null,
    marginMetadata: { status: "UNKNOWN", policyVersion: null },
    status: "DRAFT",
  },
] as const;
