export type ProfessionalType = "BUSINESS_CONSULTANT" | "INSURANCE_CORPORATE_SALES" | "TAX_ACCOUNTING" | "LABOR_HR" | "LEGAL" | "IP_PATENT" | "REAL_ESTATE" | "ADMINISTRATIVE_SUPPORT" | "MARKETING" | "IT_ERP" | "EDUCATION" | "OTHER_APPROVED";

export type ProfessionalLicense = Readonly<{
  licenseId: string;
  professionalId: string;
  type: ProfessionalType;
  qualification: string;
  verification: "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED" | "EXPIRED";
  organizationId: string | null;
  specializations: readonly string[];
  territories: readonly string[];
  validFrom: string | null;
  validUntil: string | null;
  allowedPacks: readonly string[];
  allowedActions: readonly string[];
  complianceScope: readonly string[];
}>;

export function canRouteProfessional(license: ProfessionalLicense, action: string, territory: string, at: string) {
  if (license.verification !== "VERIFIED") return false;
  if (!license.allowedActions.includes(action) || !license.territories.includes(territory)) return false;
  const time = Date.parse(at);
  if (!Number.isFinite(time)) return false;
  if (license.validFrom && time < Date.parse(license.validFrom)) return false;
  if (license.validUntil && time > Date.parse(license.validUntil)) return false;
  return true;
}
