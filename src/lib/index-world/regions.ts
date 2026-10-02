import type { IndexWorldLocale } from "./locales.ts";
export const regionLevels = ["COUNTRY", "LEVEL_1", "LEVEL_2", "LEVEL_3"] as const;
export type RegionLevel = (typeof regionLevels)[number];
export type RegionNameVersion = Readonly<{ names: Readonly<Partial<Record<IndexWorldLocale, string>>>; validFrom: string; validTo: string | null; changeReason: "CREATED" | "RENAMED" | "MERGED" | "SPLIT" | "BOUNDARY_CHANGED" | "CORRECTED" }>;
export type RegionContract = Readonly<{ regionId: string; countryId: string; officialCode: string; parentRegionId: string | null; level: RegionLevel; regionType: string; currentNames: Readonly<Partial<Record<IndexWorldLocale, string>>>; nameHistory: readonly RegionNameVersion[]; validFrom: string; validTo: string | null }>;

export function validateRegion(region: RegionContract) {
  const errors: string[] = [];
  if (!region.regionId || !region.countryId || !region.officialCode) errors.push("REGION_IDENTITY_REQUIRED");
  if (region.level === "COUNTRY" && region.parentRegionId !== null) errors.push("COUNTRY_PARENT_MUST_BE_NULL");
  if (region.level !== "COUNTRY" && region.parentRegionId === null) errors.push("NON_COUNTRY_PARENT_REQUIRED");
  if (region.validTo && region.validTo < region.validFrom) errors.push("INVALID_REGION_VALIDITY");
  if (Object.keys(region.currentNames).length === 0) errors.push("CURRENT_REGION_NAME_REQUIRED");
  return { valid: errors.length === 0, errors } as const;
}
