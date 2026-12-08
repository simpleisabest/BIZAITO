/**
 * 접속 통계의 순수 계산 계층.
 *
 * - 하루의 경계는 한국 시간(Asia/Seoul, UTC+9)이다. 대표님이 보는 "오늘"과 같아야 한다.
 * - 지표는 두 개뿐이다.
 *     views    : 페이지뷰 (화면 이동 1회 = 1)
 *     visitors : 그날 처음 온 방문자 (같은 사람이 같은 날 다시 오면 1회)
 * - 저장소(D1)에 들어가는 방문자 값은 날짜별로 해시된 값이라 다른 날과 이어 붙일 수 없다.
 *   그래서 "누적 방문"은 일별 방문자의 합이며, 화면에서도 그렇게 표시한다.
 */

export const TRAFFIC_TIME_ZONE = "Asia/Seoul";
export const TRAFFIC_UTC_OFFSET_MINUTES = 9 * 60;

export type TrafficCounter = Readonly<{ views: number; visitors: number }>;

export type TrafficDayViewsRow = Readonly<{ site: string; day: string; views: number }>;
export type TrafficDayVisitorsRow = Readonly<{ site: string; day: string; visitors: number }>;

export type TrafficSiteSummary = Readonly<{
  site: string;
  today: TrafficCounter;
  week: TrafficCounter;
  total: TrafficCounter;
  firstDay: string | null;
  lastDay: string | null;
}>;

const DAY_MS = 24 * 60 * 60 * 1000;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function shifted(value: Date | number): Date {
  return new Date(new Date(value).getTime() + TRAFFIC_UTC_OFFSET_MINUTES * 60 * 1000);
}

/** 한국 시간 기준 `YYYY-MM-DD`. */
export function trafficDayKey(at: Date | number = Date.now()): string {
  return shifted(at).toISOString().slice(0, 10);
}

/** 오늘을 포함한 최근 `days`일의 날짜 키(오래된 순). */
export function trafficDayKeys(at: Date | number = Date.now(), days = 7): string[] {
  const safeDays = Number.isFinite(days) ? Math.min(Math.max(Math.trunc(days), 1), 366) : 7;
  const end = shifted(at).getTime();
  const keys: string[] = [];
  for (let index = safeDays - 1; index >= 0; index -= 1) {
    keys.push(new Date(end - index * DAY_MS).toISOString().slice(0, 10));
  }
  return keys;
}

export function isTrafficDayKey(value: unknown): value is string {
  if (typeof value !== "string" || !DAY_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** 사이트 키(호스트). `www.`는 떼고 소문자로만 남긴다. */
export function normalizeTrafficHost(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim().toLowerCase();
  if (!trimmed || trimmed.length > 253) return null;
  const withoutPort = trimmed.replace(/:\d{1,5}$/, "");
  const host = withoutPort.startsWith("www.") ? withoutPort.slice(4) : withoutPort;
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(host)) return null;
  return host;
}

/**
 * 기록할 경로. 쿼리·해시는 버리고, 개인정보가 실릴 수 있는 아주 긴 경로는 자른다.
 * `//`, `\`, 스크립트가 섞인 값은 받지 않는다.
 */
export function normalizeTrafficPath(input: unknown): string | null {
  if (typeof input !== "string") return null;
  let value = input.trim();
  if (!value) return "/";
  if (value.includes("\\") || value.includes("//") || /[\u0000-\u001f\u007f]/.test(value)) return null;
  if (!value.startsWith("/")) return null;
  value = value.split("#")[0]?.split("?")[0] ?? "/";
  if (value.length > 200) value = value.slice(0, 200);
  return value || "/";
}

/** 방문자 화면에서 만든 불투명 ID. 형식만 확인하고 원문은 저장하지 않는다. */
export function isTrafficVisitorId(input: unknown): input is string {
  return typeof input === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(input);
}

/**
 * 방문자 ID를 날짜별 해시로 바꾼다. 저장소에는 이 해시만 남기 때문에
 * 다른 날의 같은 사람과 이어 붙일 수 없다(일별 순 방문자만 셀 수 있다).
 */
export async function hashTrafficVisitor(
  visitorId: string,
  day: string,
  site: string,
): Promise<string> {
  const payload = `${day}|${site}|${visitorId}|bizaito-traffic-v1`;
  const bytes = new TextEncoder().encode(payload);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function emptyCounter(): { views: number; visitors: number } {
  return { views: 0, visitors: 0 };
}

function addCounter(target: { views: number; visitors: number }, add: Partial<TrafficCounter>): void {
  target.views += Number.isFinite(add.views) ? Number(add.views) : 0;
  target.visitors += Number.isFinite(add.visitors) ? Number(add.visitors) : 0;
}

/**
 * 일별 행을 사이트별 오늘·7일·누적 요약으로 접는다.
 * 7일은 오늘을 포함한 7일(한국 시간 기준 날짜 키)이다.
 */
export function summarizeTraffic(
  viewRows: readonly TrafficDayViewsRow[],
  visitorRows: readonly TrafficDayVisitorsRow[],
  at: Date | number = Date.now(),
): TrafficSiteSummary[] {
  const today = trafficDayKey(at);
  const window = new Set(trafficDayKeys(at, 7));
  const summaries = new Map<
    string,
    {
      today: { views: number; visitors: number };
      week: { views: number; visitors: number };
      total: { views: number; visitors: number };
      firstDay: string | null;
      lastDay: string | null;
    }
  >();

  const ensure = (site: string) => {
    let summary = summaries.get(site);
    if (!summary) {
      summary = { today: emptyCounter(), week: emptyCounter(), total: emptyCounter(), firstDay: null, lastDay: null };
      summaries.set(site, summary);
    }
    return summary;
  };

  for (const row of viewRows) {
    if (typeof row.site !== "string" || !row.site || !isTrafficDayKey(row.day)) continue;
    const views = Number(row.views);
    if (!Number.isFinite(views) || views <= 0) continue;
    const summary = ensure(row.site);
    addCounter(summary.total, { views });
    if (window.has(row.day)) addCounter(summary.week, { views });
    if (row.day === today) addCounter(summary.today, { views });
    if (!summary.firstDay || row.day < summary.firstDay) summary.firstDay = row.day;
    if (!summary.lastDay || row.day > summary.lastDay) summary.lastDay = row.day;
  }

  for (const row of visitorRows) {
    if (typeof row.site !== "string" || !row.site || !isTrafficDayKey(row.day)) continue;
    const visitors = Number(row.visitors);
    if (!Number.isFinite(visitors) || visitors <= 0) continue;
    const summary = ensure(row.site);
    addCounter(summary.total, { visitors });
    if (window.has(row.day)) addCounter(summary.week, { visitors });
    if (row.day === today) addCounter(summary.today, { visitors });
    if (!summary.firstDay || row.day < summary.firstDay) summary.firstDay = row.day;
    if (!summary.lastDay || row.day > summary.lastDay) summary.lastDay = row.day;
  }

  return [...summaries.entries()]
    .map(([site, summary]) => ({
      site,
      today: { ...summary.today },
      week: { ...summary.week },
      total: { ...summary.total },
      firstDay: summary.firstDay,
      lastDay: summary.lastDay,
    }))
    .sort((left, right) => (left.site < right.site ? -1 : left.site > right.site ? 1 : 0));
}

/** 사이트별 요약을 합친 전체 합계. */
export function sumTraffic(summaries: readonly TrafficSiteSummary[]): Readonly<{
  today: TrafficCounter;
  week: TrafficCounter;
  total: TrafficCounter;
}> {
  const today = emptyCounter();
  const week = emptyCounter();
  const total = emptyCounter();
  for (const summary of summaries) {
    addCounter(today, summary.today);
    addCounter(week, summary.week);
    addCounter(total, summary.total);
  }
  return { today, week, total };
}
