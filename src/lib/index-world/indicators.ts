import type { IndexWorldLocale } from "./locales.ts";
import type { RegionLevel } from "./regions.ts";
export const indicatorDomains = ["POPULATION", "HOUSEHOLD", "HOUSING", "BUSINESS", "EMPLOYMENT", "INCOME", "EDUCATION", "MEDICAL", "TRANSPORT", "TOURISM", "ECONOMY", "K_CULTURE"] as const;
export type IndicatorDomain = (typeof indicatorDomains)[number];
export type IndicatorContract = Readonly<{ indicatorId: string; domain: IndicatorDomain; labels: Readonly<Partial<Record<IndexWorldLocale, string>>>; definitions: Readonly<Partial<Record<IndexWorldLocale, string>>>; unitCode: string; frequency: "MONTHLY" | "QUARTERLY" | "ANNUAL" | "IRREGULAR"; supportedRegionLevels: readonly RegionLevel[]; calculationMethod: string | null; formulaVersion: string | null; active: boolean }>;

export function validateIndicator(indicator: IndicatorContract) {
  const errors: string[] = [];
  if (!indicator.indicatorId || !indicator.unitCode) errors.push("INDICATOR_IDENTITY_REQUIRED");
  if (Object.keys(indicator.labels).length === 0) errors.push("INDICATOR_LABEL_REQUIRED");
  if (indicator.supportedRegionLevels.length === 0) errors.push("REGION_LEVEL_REQUIRED");
  if (indicator.calculationMethod && !indicator.formulaVersion) errors.push("FORMULA_VERSION_REQUIRED");
  return { valid: errors.length === 0, errors } as const;
}
