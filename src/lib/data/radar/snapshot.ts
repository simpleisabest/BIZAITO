import { categorize, detectRegion, isOpenEndedPeriod, kstDate, normalizeTimestamp, parsePeriod, tagsOf } from "./parse.ts";
import { radarSources } from "./sources.ts";
import type { RadarCategoryId, RadarEntry, RadarFailure, RadarSnapshot, RadarSourceRun, RawEntry } from "./types.ts";

export const RADAR_SCHEMA = "bizaito-data-radar/1" as const;
const MAX_ENTRIES = 200;
const CATEGORY_IDS: readonly RadarCategoryId[] = [
  "finance",
  "management",
  "startup",
  "tech",
  "hiring",
  "export",
  "domestic",
  "policy",
  "other",
];

export type SourceRunInput = Readonly<{
  sourceId: string;
  ok: boolean;
  entries: number;
  fetchedAt: string | null;
  note: string;
}>;

export function toEntry(raw: RawEntry): RadarEntry {
  const period = parsePeriod(raw.periodText);
  const summary = raw.summary.trim();
  return {
    agency: raw.agency.trim(),
    category: categorize(raw.categoryText, raw.title, raw.kind),
    endDate: period.endDate,
    id: `${raw.sourceId}:${raw.externalId}`,
    kind: raw.kind,
    operator: raw.operator.trim(),
    periodText: raw.periodText.trim(),
    publishedAt: raw.publishedAt,
    region: detectRegion(raw.title, raw.agency),
    sourceId: raw.sourceId,
    sourceName: radarSources.find((source) => source.id === raw.sourceId)?.name ?? raw.sourceId,
    startDate: period.startDate,
    summary,
    tags: tagsOf(raw.title, summary),
    title: raw.title.replace(/\s+/g, " ").trim(),
    url: raw.url,
  };
}

function titleKey(title: string) {
  return title.replace(/[\s[\]()\-–~·ㆍ.,/'"“”]/g, "").toLocaleLowerCase("ko");
}

/** 같은 공고가 여러 출처에 올라오면 정보가 많은 쪽 하나만 남긴다. */
function dedupe(entries: readonly RadarEntry[]): RadarEntry[] {
  const byTitle = new Map<string, RadarEntry>();
  for (const entry of entries) {
    const key = titleKey(entry.title);
    const current = byTitle.get(key);
    if (!current) {
      byTitle.set(key, entry);
      continue;
    }
    const score = (item: RadarEntry) => (item.endDate ? 2 : 0) + (item.agency ? 1 : 0) + (item.periodText ? 1 : 0);
    if (score(entry) > score(current)) byTitle.set(key, entry);
  }
  return [...byTitle.values()];
}

/** 마감이 남은 공고를 앞에, 이미 지난 공고를 뒤에 둔다. 같은 무리에서는 마감이 가까운 순서. */
function sortEntries(entries: readonly RadarEntry[], today: string): RadarEntry[] {
  const expired = (entry: RadarEntry) => (entry.endDate && entry.endDate < today ? 1 : 0);
  return [...entries].sort((left, right) => {
    const byExpiry = expired(left) - expired(right);
    if (byExpiry !== 0) return byExpiry;
    if (left.endDate && right.endDate && left.endDate !== right.endDate) return left.endDate.localeCompare(right.endDate);
    if (!left.endDate !== !right.endDate) return left.endDate ? -1 : 1;
    return (right.publishedAt ?? "").localeCompare(left.publishedAt ?? "");
  });
}

export function buildRadarSnapshot(input: {
  now: Date;
  raw: readonly RawEntry[];
  runs: readonly SourceRunInput[];
  failures: readonly RadarFailure[];
}): RadarSnapshot {
  const { now } = input;
  const entries = sortEntries(dedupe(input.raw.map(toEntry)), kstDate(now)).slice(0, MAX_ENTRIES);

  const sources: RadarSourceRun[] = radarSources.map((source) => {
    const run = input.runs.find((item) => item.sourceId === source.id);
    return {
      entries: run?.entries ?? 0,
      feedUrl: source.feedUrl,
      fetchedAt: run?.fetchedAt ?? null,
      id: source.id,
      licence: source.licence,
      name: source.name,
      note: run?.note || source.note,
      ok: run?.ok ?? false,
      operator: source.operator,
      url: source.url,
      usage: source.usage,
    };
  });

  return {
    counts: {
      entries: entries.length,
      failures: input.failures.length,
      sources: sources.filter((source) => source.ok).length,
    },
    entries,
    failures: input.failures,
    generatedAt: now.toISOString(),
    schema: RADAR_SCHEMA,
    sources,
    status: input.failures.length === 0 ? "ok" : entries.length === 0 ? "partial" : "partial",
  };
}

export function validateRadarSnapshot(value: unknown): RadarSnapshot {
  const snapshot = value as RadarSnapshot;
  const fail = (reason: string): never => {
    throw new Error(`data-radar: snapshot is not valid (${reason})`);
  };
  if (!snapshot || typeof snapshot !== "object") fail("not an object");
  if (snapshot.schema !== RADAR_SCHEMA) fail("schema");
  if (!snapshot.generatedAt || Number.isNaN(new Date(snapshot.generatedAt).getTime())) fail("generatedAt");
  if (!Array.isArray(snapshot.entries)) fail("entries");
  if (!Array.isArray(snapshot.sources)) fail("sources");
  if (!Array.isArray(snapshot.failures)) fail("failures");
  if (snapshot.counts?.entries !== snapshot.entries.length) fail("counts.entries");
  for (const entry of snapshot.entries) {
    if (!entry.id || !entry.title) fail("entry.id/title");
    if (!CATEGORY_IDS.includes(entry.category)) fail(`entry.category ${String(entry.category)}`);
    if (entry.kind !== "grant" && entry.kind !== "press") fail(`entry.kind ${entry.id}`);
    if (!/^https?:\/\//.test(entry.url)) fail(`entry.url ${entry.id}`);
    if (entry.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(entry.endDate)) fail(`entry.endDate ${entry.id}`);
    if (entry.startDate && !/^\d{4}-\d{2}-\d{2}$/.test(entry.startDate)) fail(`entry.startDate ${entry.id}`);
    if (entry.publishedAt && Number.isNaN(new Date(entry.publishedAt).getTime())) fail(`entry.publishedAt ${entry.id}`);
  }
  return snapshot;
}

/** 이전 스냅샷과 비교해 새로 들어온 항목 ID를 뽑는다(변경 이력 기록용). */
export function newEntryIds(previous: RadarSnapshot | null, next: RadarSnapshot): string[] {
  if (!previous) return [];
  const before = new Set(previous.entries.map((entry) => entry.id));
  return next.entries.filter((entry) => !before.has(entry.id)).map((entry) => entry.id);
}

export function snapshotRunLine(snapshot: RadarSnapshot, newIds: readonly string[]) {
  return JSON.stringify({
    entries: snapshot.counts.entries,
    failures: snapshot.counts.failures,
    generatedAt: snapshot.generatedAt,
    new: newIds.length,
    status: snapshot.status,
  });
}

export { kstDate, isOpenEndedPeriod, normalizeTimestamp };
