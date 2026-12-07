import { isOpenEndedPeriod } from "./parse.ts";
import type { RadarCategoryId, RadarEntry, RadarEntryStatus, RadarSnapshot } from "./types.ts";
import { radarCategoryMeta, radarCategoryOrder } from "../taxonomy.ts";

const DAY = 24 * 60 * 60 * 1000;

export function todayKst(now: Date = new Date()): string {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function daysUntil(date: string, today: string): number {
  const target = Date.parse(`${date}T00:00:00Z`);
  const base = Date.parse(`${today}T00:00:00Z`);
  if (Number.isNaN(target) || Number.isNaN(base)) return Number.NaN;
  return Math.round((target - base) / DAY);
}

export function entryStatus(entry: RadarEntry, today: string): RadarEntryStatus {
  if (entry.kind === "press") return "announcement";
  if (entry.endDate) {
    const left = daysUntil(entry.endDate, today);
    if (Number.isNaN(left)) return "unknown";
    if (left < 0) return "closed";
    return left <= 7 ? "closing" : "open";
  }
  if (isOpenEndedPeriod(entry.periodText)) return "open-ended";
  return "unknown";
}

function isFresh(entry: RadarEntry, today: string) {
  if (!entry.publishedAt) return false;
  const published = entry.publishedAt.slice(0, 10);
  const diff = (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${published}T00:00:00Z`)) / DAY;
  return diff >= 0 && diff <= 7;
}

export function entryHref(entry: RadarEntry) {
  return entry.url;
}

export type Facet = Readonly<{ id: string; label: string; count: number }>;

export type RadarSummary = Readonly<{
  total: number;
  open: number;
  closing: number;
  openEnded: number;
  announcements: number;
  closed: number;
  fresh: number;
  categories: readonly Facet[];
  regions: readonly Facet[];
  agencies: readonly Facet[];
  tags: readonly Facet[];
  nextDeadline: RadarEntry | null;
  medianDaysLeft: number | null;
}>;

function countBy<T>(items: readonly T[], pick: (item: T) => string | null): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    const key = pick(item);
    if (!key) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

export function summarizeRadar(snapshot: RadarSnapshot, today: string): RadarSummary {
  const actionable = snapshot.entries.filter((entry) => entryStatus(entry, today) !== "closed");
  const statuses = actionable.map((entry) => entryStatus(entry, today));
  const openWithDate = actionable
    .filter((entry) => entry.endDate && entryStatus(entry, today) !== "closed")
    .map((entry) => daysUntil(entry.endDate as string, today))
    .filter((value) => Number.isFinite(value))
    .sort((left, right) => left - right);

  const categoryCounts = countBy(actionable, (entry) => entry.category);
  const categories: Facet[] = radarCategoryOrder
    .filter((id) => (categoryCounts.get(id) ?? 0) > 0)
    .map((id) => ({ count: categoryCounts.get(id) ?? 0, id, label: radarCategoryMeta[id].label }))
    .sort((left, right) => right.count - left.count);

  const regions = [...countBy(actionable, (entry) => entry.region).entries()]
    .map(([id, count]) => ({ count, id, label: id }))
    .sort((left, right) => right.count - left.count)
    .slice(0, 8);
  const agencies = [...countBy(actionable, (entry) => entry.agency || null).entries()]
    .map(([id, count]) => ({ count, id, label: id }))
    .sort((left, right) => right.count - left.count)
    .slice(0, 6);
  const tags = [...countBy(actionable, (entry) => entry.tags[0] ?? null).entries()]
    .map(([id, count]) => ({ count, id, label: id }))
    .sort((left, right) => right.count - left.count)
    .slice(0, 8);

  const nextDeadline =
    actionable
      .filter((entry) => entry.endDate && entryStatus(entry, today) !== "closed")
      .sort((left, right) => (left.endDate as string).localeCompare(right.endDate as string))[0] ?? null;

  const medianDaysLeft = openWithDate.length === 0 ? null : openWithDate[Math.floor(openWithDate.length / 2)];

  return {
    agencies,
    announcements: snapshot.entries.filter((entry) => entry.kind === "press").length,
    categories,
    closed: snapshot.entries.length - actionable.length,
    closing: statuses.filter((status) => status === "closing").length,
    fresh: actionable.filter((entry) => isFresh(entry, today)).length,
    medianDaysLeft,
    nextDeadline,
    open: statuses.filter((status) => status === "open").length,
    openEnded: statuses.filter((status) => status === "open-ended").length,
    regions,
    tags,
    total: snapshot.entries.length,
  };
}

export type RadarFilters = Readonly<{
  q: string;
  category?: RadarCategoryId;
  region?: string;
  tag?: string;
  status?: "closing" | "fresh" | "open-ended";
}>;

export function filterRadarEntries(entries: readonly RadarEntry[], filters: RadarFilters, today: string): RadarEntry[] {
  const query = filters.q.trim().toLocaleLowerCase("ko");
  return entries.filter((entry) => {
    const status = entryStatus(entry, today);
    if (status === "closed") return false;
    if (filters.category && entry.category !== filters.category) return false;
    if (filters.region && entry.region !== filters.region) return false;
    if (filters.tag && !entry.tags.includes(filters.tag)) return false;
    if (filters.status === "closing" && status !== "closing") return false;
    if (filters.status === "open-ended" && status !== "open-ended") return false;
    if (filters.status === "fresh" && !isFresh(entry, today)) return false;
    if (!query) return true;
    const haystack = [entry.title, entry.agency, entry.operator, entry.region, radarCategoryMeta[entry.category].label, entry.tags.join(" ")]
      .join(" ")
      .toLocaleLowerCase("ko");
    return haystack.includes(query);
  });
}

export function statusLabel(entry: RadarEntry, today: string): string {
  const status = entryStatus(entry, today);
  if (status === "closing") return `마감 D-${daysUntil(entry.endDate as string, today)}`;
  if (status === "open" && entry.endDate) return `D-${daysUntil(entry.endDate, today)}`;
  if (status === "announcement") return "정책 발표";
  if (status === "open-ended") return "상시·소진 시까지";
  if (status === "unknown") return "기간 원문 확인";
  return "마감";
}

export function isRadarStatus(value: string | undefined): value is "closing" | "fresh" | "open-ended" {
  return value === "closing" || value === "fresh" || value === "open-ended";
}
