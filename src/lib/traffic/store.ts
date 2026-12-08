/**
 * 접속 통계 저장소 — Cloudflare D1.
 *
 * 왜 자체 1차 트래킹인가
 * - 화면(브라우저)이 같은 도메인의 `POST /api/track` 으로 한 번 보내고, 워커가 D1에 집계한다.
 * - 외부 분석 서비스·유료 API·토큰이 필요 없고(코스트 제로), 숫자는 전부 실측이다.
 * - D1 바인딩이 없는 환경(로컬 `next dev`, 바인딩 전 배포)에서는 아무 숫자도 만들지 않고
 *   `available: false` 로 돌려준다. 화면은 그때 "연동 대기"로 표시한다(가짜 숫자 금지).
 *
 * 개인정보
 * - IP·User-Agent·쿠키·이메일을 저장하지 않는다.
 * - 방문자 ID는 브라우저가 만든 불투명 난수이고, 저장 전에 `날짜|사이트` 별 SHA-256 해시로 바꾼다.
 *   그래서 저장소만으로는 같은 사람을 다른 날과 이어 붙일 수 없다.
 */

import { adminTrafficSiteByHost, adminTrafficSites, isKnownTrafficHost } from "../../config/admin/traffic-sites";
import { resolveD1, type D1Database } from "../d1/d1";

import {
  hashTrafficVisitor,
  normalizeTrafficHost,
  normalizeTrafficPath,
  sumTraffic,
  summarizeTraffic,
  trafficDayKey,
  type TrafficCounter,
  type TrafficDayViewsRow,
  type TrafficDayVisitorsRow,
  type TrafficSiteSummary,
} from "./stats";

export type TrafficOverviewReason = "ok" | "not-configured" | "query-failed";

export type TrafficSiteRow = Readonly<{
  id: string;
  name: string;
  host: string;
  url: string | null;
  /** 이 사이트에서 한 번이라도 기록이 들어왔는가. false면 화면은 "연동 대기"로 보여준다. */
  connected: boolean;
  today: TrafficCounter;
  week: TrafficCounter;
  total: TrafficCounter;
  lastDay: string | null;
}>;

export type TrafficOverview = Readonly<{
  available: boolean;
  reason: TrafficOverviewReason;
  generatedAt: string;
  timeZone: "Asia/Seoul";
  /** 이 저장소에 처음 기록이 들어온 날(한국 시간). 없으면 null. */
  trackingSince: string | null;
  totals: Readonly<{ today: TrafficCounter; week: TrafficCounter; total: TrafficCounter }>;
  sites: readonly TrafficSiteRow[];
}>;

export type RecordTrafficInput = Readonly<{
  host: string;
  path: string;
  visitorId: string;
  at?: Date | number;
}>;

export type RecordTrafficResult = Readonly<{
  ok: boolean;
  /** D1에 실제로 남았는가. false면 이 요청은 집계되지 않았다. */
  persisted: boolean;
  reason: "recorded" | "invalid" | "not-configured" | "write-failed";
}>;

const emptyCounter: TrafficCounter = Object.freeze({ views: 0, visitors: 0 });

async function resolveTrafficDb(explicit?: D1Database): Promise<D1Database | null> {
  if (explicit) return explicit;
  try {
    return await resolveD1();
  } catch {
    return null;
  }
}

/**
 * 수집 저장소가 없을 때의 정직한 상태.
 * 숫자는 하나도 만들지 않고, 사이트 목록만 "연동 대기"로 세운다.
 */
export function unavailableTrafficOverview(
  reason: TrafficOverviewReason = "not-configured",
  generatedAt: string = new Date().toISOString(),
): TrafficOverview {
  return {
    available: false,
    reason,
    generatedAt,
    timeZone: "Asia/Seoul",
    trackingSince: null,
    totals: { today: emptyCounter, week: emptyCounter, total: emptyCounter },
    sites: adminTrafficSites.map((site) => ({
      id: site.id,
      name: site.name,
      host: site.host,
      url: site.url,
      connected: false,
      today: emptyCounter,
      week: emptyCounter,
      total: emptyCounter,
      lastDay: null,
    })),
  };
}

/** 화면 이동 1회를 집계한다. 같은 방문자의 같은 날 두 번째부터는 방문자 수가 늘지 않는다. */
export async function recordTraffic(
  input: RecordTrafficInput,
  options: { db?: D1Database } = {},
): Promise<RecordTrafficResult> {
  const site = normalizeTrafficHost(input.host);
  const path = normalizeTrafficPath(input.path);
  if (!site || !path || typeof input.visitorId !== "string" || input.visitorId.length < 8) {
    return { ok: false, persisted: false, reason: "invalid" };
  }
  // 우리 사이트 호스트가 아니면 남기지 않는다(엔드포인트와 같은 규칙을 저장소에서도 지킨다).
  if (!isKnownTrafficHost(site)) return { ok: false, persisted: false, reason: "invalid" };

  const db = await resolveTrafficDb(options.db);
  if (!db) return { ok: false, persisted: false, reason: "not-configured" };

  const at = input.at ?? Date.now();
  const day = trafficDayKey(at);
  const recordedAt = new Date(at).toISOString();
  const visitorHash = await hashTrafficVisitor(input.visitorId, day, site);

  try {
    await db.batch([
      db
        .prepare(
          `INSERT INTO traffic_daily_views (site, day, path, views, updated_at)
           VALUES (?, ?, ?, 1, ?)
           ON CONFLICT (site, day, path) DO UPDATE SET views = views + 1, updated_at = excluded.updated_at`,
        )
        .bind(site, day, path, recordedAt),
      db
        .prepare(
          `INSERT OR IGNORE INTO traffic_daily_visitors (site, day, visitor_hash, first_path, created_at)
           VALUES (?, ?, ?, ?, ?)`,
        )
        .bind(site, day, visitorHash, path, recordedAt),
    ]);
    return { ok: true, persisted: true, reason: "recorded" };
  } catch {
    return { ok: false, persisted: false, reason: "write-failed" };
  }
}

function numeric(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

/**
 * 대표님 화면에 보여줄 전체 현황.
 * `sites`에는 사이트 목록(등록된 패밀리 + 니오라)이 모두 들어가고, 기록이 없는 사이트는
 * `connected: false` 로 남는다. 등록되지 않은 호스트에 기록이 있으면 그 호스트도 뒤에 붙인다.
 */
export async function readTrafficOverview(
  options: { db?: D1Database; now?: Date | number } = {},
): Promise<TrafficOverview> {
  const now = options.now ?? Date.now();
  const generatedAt = new Date(now).toISOString();

  const overviewWithoutData = (reason: TrafficOverviewReason): TrafficOverview =>
    unavailableTrafficOverview(reason, generatedAt);

  const db = await resolveTrafficDb(options.db);
  if (!db) return overviewWithoutData("not-configured");

  let viewRows: TrafficDayViewsRow[];
  let visitorRows: TrafficDayVisitorsRow[];
  try {
    const views = await db
      .prepare(`SELECT site, day, SUM(views) AS views FROM traffic_daily_views GROUP BY site, day`)
      .all<{ site: string; day: string; views: number | string | null }>();
    const visitors = await db
      .prepare(`SELECT site, day, COUNT(*) AS visitors FROM traffic_daily_visitors GROUP BY site, day`)
      .all<{ site: string; day: string; visitors: number | string | null }>();
    viewRows = (views.results ?? []).map((row) => ({
      site: String(row.site ?? ""),
      day: String(row.day ?? ""),
      views: numeric(row.views),
    }));
    visitorRows = (visitors.results ?? []).map((row) => ({
      site: String(row.site ?? ""),
      day: String(row.day ?? ""),
      visitors: numeric(row.visitors),
    }));
  } catch {
    return overviewWithoutData("query-failed");
  }

  const summaries = summarizeTraffic(viewRows, visitorRows, now);
  const summaryBySite = new Map<string, TrafficSiteSummary>(summaries.map((summary) => [summary.site, summary]));

  const rows: TrafficSiteRow[] = adminTrafficSites.map((site) => {
    const summary = summaryBySite.get(site.host);
    return {
      id: site.id,
      name: site.name,
      host: site.host,
      url: site.url,
      connected: Boolean(summary),
      today: summary?.today ?? emptyCounter,
      week: summary?.week ?? emptyCounter,
      total: summary?.total ?? emptyCounter,
      lastDay: summary?.lastDay ?? null,
    };
  });

  for (const summary of summaries) {
    if (adminTrafficSiteByHost.has(summary.site)) continue;
    rows.push({
      id: `unknown:${summary.site}`,
      name: summary.site,
      host: summary.site,
      url: `https://${summary.site}`,
      connected: true,
      today: summary.today,
      week: summary.week,
      total: summary.total,
      lastDay: summary.lastDay,
    });
  }

  const connectedOnly = summaries;
  const trackingSince =
    connectedOnly.length === 0
      ? null
      : connectedOnly.reduce<string | null>(
          (earliest, summary) =>
            summary.firstDay && (!earliest || summary.firstDay < earliest) ? summary.firstDay : earliest,
          null,
        );

  return {
    available: true,
    reason: "ok",
    generatedAt,
    timeZone: "Asia/Seoul",
    trackingSince,
    totals: sumTraffic(connectedOnly),
    sites: rows,
  };
}
