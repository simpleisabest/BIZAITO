export const professionalVerificationStatuses = ["VERIFIED", "UNVERIFIED", "EXPIRED", "SUSPENDED"] as const;

export type ProfessionalVerificationStatus = (typeof professionalVerificationStatuses)[number];

export type ProfessionalCapabilityPreview = Readonly<{
  professionalType: "INSURANCE_ADVISOR";
  verificationStatus: ProfessionalVerificationStatus;
  providerOrAgency: null;
  validFrom: null;
  validUntil: null;
  status: "PREVIEW_ONLY";
  authoritySource: "NONE";
}>;

export function buildInsuranceAdvisorPreview(verificationStatus: ProfessionalVerificationStatus): ProfessionalCapabilityPreview {
  return {
    professionalType: "INSURANCE_ADVISOR",
    verificationStatus,
    providerOrAgency: null,
    validFrom: null,
    validUntil: null,
    status: "PREVIEW_ONLY",
    authoritySource: "NONE",
  };
}

export function canPreviewAdvisorWorkflow(capability: ProfessionalCapabilityPreview): boolean {
  return capability.verificationStatus === "VERIFIED";
}
