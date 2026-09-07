export type ReportEvidenceStatus = "VERIFIED" | "ESTIMATED" | "AI_INFERENCE";

export type BusinessReport = Readonly<{
  reportId: string;
  version: string;
  locale: string;
  currency: string;
  generatedAt: string;
  title: string;
  executiveSummary: string;
  scores: readonly Readonly<{ label: string; value: number; unit: string; evidenceStatus: ReportEvidenceStatus }>[];
  verifiedFacts: readonly Readonly<{ statement: string; evidenceId: string }>[];
  aiAnalysis: readonly Readonly<{ statement: string; confidence: number; evidenceIds: readonly string[]; verificationRequired: true }>[];
  problems: readonly string[];
  needs: readonly string[];
  opportunities: readonly string[];
  recommendations: readonly string[];
  nextBestActions: readonly Readonly<{ action: string; owner: string; deadline: string | null }>[];
  roadmap: Readonly<{ day30: readonly string[]; day60: readonly string[]; day90: readonly string[] }>;
  requiredDocuments: readonly string[];
  evidenceAppendix: readonly string[];
  disclaimer: string;
  integrityHash: string | null;
}>;

export function validateBusinessReport(report: BusinessReport) {
  const errors: string[] = [];
  if (!report.reportId || !report.version) errors.push("IDENTITY_REQUIRED");
  if (!report.locale || !report.currency) errors.push("LOCALE_CURRENCY_REQUIRED");
  if (!Number.isFinite(Date.parse(report.generatedAt))) errors.push("GENERATED_AT_INVALID");
  if (!report.title.trim() || !report.executiveSummary.trim()) errors.push("CORE_CONTENT_REQUIRED");
  if (!report.disclaimer.trim()) errors.push("DISCLAIMER_REQUIRED");
  if (report.aiAnalysis.some((item) => item.confidence < 0 || item.confidence > 1 || !item.evidenceIds.length)) errors.push("AI_EVIDENCE_INVALID");
  if (report.verifiedFacts.some((item) => !item.evidenceId)) errors.push("FACT_EVIDENCE_REQUIRED");
  return errors;
}

export const reportRenderingContract = Object.freeze({
  officialTextInGeneratedImage: false,
  koreanCompatibleFontRequired: true,
  fontEmbeddingRequiredForPortableDocuments: true,
  targets: ["SCREEN", "PDF", "DOCX"] as const,
  qa: ["KOREAN_GLYPH", "TEXT_OVERFLOW", "TABLE_OVERFLOW", "CHART_LABEL", "PAGE_OVERFLOW", "LINE_BREAK", "CURRENCY", "DATE", "LOCALE", "REPORT_ID", "VERSION", "HASH"] as const,
});
