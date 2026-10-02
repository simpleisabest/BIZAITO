import type { ObservationContract } from "./observations.ts";
export const visualizationKinds = ["MAP", "TIME_SERIES", "RANKING", "COMPARE", "KPI"] as const;
export type VisualizationKind = (typeof visualizationKinds)[number];
export type VisualizationContract = Readonly<{ kind: VisualizationKind; title: string; observations: readonly ObservationContract[]; accessibleSummary: string; tableFallback: boolean }>;
export function validateVisualization(value: VisualizationContract) { const errors: string[] = []; if (!value.title || !value.accessibleSummary) errors.push("ACCESSIBLE_TEXT_REQUIRED"); if (!value.tableFallback) errors.push("TABLE_FALLBACK_REQUIRED"); if (value.observations.length === 0) errors.push("OBSERVATIONS_REQUIRED"); return { valid: errors.length === 0, errors } as const; }
