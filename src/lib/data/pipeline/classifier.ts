import { categoryKeywords, classificationThresholds } from "./classification-config.ts";
import type { ClassificationResult, DataSourceDefinition, NormalizedDataRecord, PipelineCategory } from "./types.ts";

export function classifyNormalizedRecord(record: NormalizedDataRecord, source: DataSourceDefinition, now = new Date()): ClassificationResult {
  const searchable = [record.title, record.description, record.organization, record.dataType, JSON.stringify(record.metadata)]
    .join(" ")
    .toLocaleLowerCase("ko");
  const scores = (Object.entries(categoryKeywords) as [PipelineCategory, readonly string[]][]).map(
    ([category, keywords]) => {
      const matches = keywords.filter((keyword) => searchable.includes(keyword.toLocaleLowerCase("ko")));
      const sourceBonus = category === "public" && /official|public|government|공공/i.test(`${source.sourceType} ${source.provider}`) ? 1 : 0;
      return { category, matches, score: matches.length + sourceBonus };
    },
  );
  scores.sort((left, right) => right.score - left.score || left.category.localeCompare(right.category));
  const primary = scores[0];
  const primaryCategory = primary.score > 0 ? primary.category : fallbackCategory(record.dataType);
  const confidence = confidenceForScore(primary.score);
  const secondaryCategories = scores
    .filter((result) => result.category !== primaryCategory && result.score >= 2)
    .map((result) => result.category);
  const tags = [...new Set(scores.flatMap((result) => result.matches))].slice(0, 12);

  return {
    classifiedAt: now.toISOString(),
    classificationConfidence: confidence,
    classificationMethod: "deterministic_rules_v1",
    decision:
      confidence >= classificationThresholds.autoVerifiedCandidate
        ? "auto_verified_candidate"
        : confidence >= classificationThresholds.autoClassified
          ? "auto_classified"
          : "review_required",
    primaryCategory,
    secondaryCategories,
    tags,
  };
}

function confidenceForScore(score: number) {
  if (score >= 5) return 0.92;
  if (score === 4) return 0.84;
  if (score === 3) return 0.76;
  if (score === 2) return 0.68;
  if (score === 1) return 0.58;
  return 0.45;
}

function fallbackCategory(dataType: string): PipelineCategory {
  if (/stat|통계|지표/i.test(dataType)) return "market";
  return "service";
}
