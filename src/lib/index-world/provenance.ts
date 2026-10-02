export type ProvenanceContract = Readonly<{ sourceOrganization: string; datasetTitle: string; sourceId: string; sourceUrl: string; referencePeriod: string; publicationDate: string; ingestedAt: string; unitCode: string; licenseName: string; licenseUrl: string | null; calculationMethod: string | null; dataVersion: string }>;
export function validateProvenance(value: ProvenanceContract) {
  const required = [value.sourceOrganization, value.datasetTitle, value.sourceId, value.referencePeriod, value.publicationDate, value.ingestedAt, value.unitCode, value.licenseName, value.dataVersion];
  const urlValid = /^https:\/\//.test(value.sourceUrl);
  return { valid: required.every(Boolean) && urlValid, errors: [...(required.every(Boolean) ? [] : ["PROVENANCE_REQUIRED"]), ...(urlValid ? [] : ["SOURCE_URL_INVALID"])] } as const;
}
