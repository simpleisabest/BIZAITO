import radarLatest from "./radar/latest.json";
import { validateRadarSnapshot } from "./radar/snapshot.ts";
import type { RadarSnapshot } from "./radar/types.ts";

/**
 * BIZAITO DATA 화면이 쓰는 단일 진입점.
 *
 * - `radar/latest.json`은 `node --experimental-strip-types scripts/data-radar.mjs`가
 *   공식 공개 피드에서 수집해 갱신한다(GitHub Actions `data-radar`).
 * - 손으로 고치지 않는다. 값이 이상하면 `validateRadarSnapshot`이 빌드를 멈춘다.
 */
let cached: RadarSnapshot | null = null;

export function getRadarSnapshot(): RadarSnapshot {
  if (!cached) cached = validateRadarSnapshot(radarLatest);
  return cached;
}

export { dataGuides, getDataGuide } from "./guides.ts";
export type { DataGuide } from "./guides.ts";
export { radarCategoryMeta, radarCategoryOrder, practicePillars, dataPrinciples } from "./taxonomy.ts";
export { excludedSources, radarSources } from "./radar/sources.ts";
export {
  daysUntil,
  entryHref,
  entryStatus,
  filterRadarEntries,
  isRadarStatus,
  statusLabel,
  summarizeRadar,
  todayKst,
} from "./radar/view.ts";
export type { Facet, RadarFilters, RadarSummary } from "./radar/view.ts";
export type { RadarCategoryId, RadarEntry, RadarSnapshot } from "./radar/types.ts";
