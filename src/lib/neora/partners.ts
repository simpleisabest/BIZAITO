/**
 * 니오라 분양 사업자 현황 — 커맨드 센터용 읽기 전용 연동.
 *
 * 어디서 읽는가(우선순위)
 *  1) NEORA_PARTNERS_API_URL + NEORA_PARTNERS_API_SECRET 이 있으면 사업자 스튜디오의
 *     보호된 관리 API(`/api/admin/partners`)를 서버에서 호출한다. (권장 경로)
 *  2) 없으면 Cloudflare D1 바인딩 `NEORA_DB`(neora-shop)의 partners·partner_visits를 직접 읽는다.
 *  3) 둘 다 없으면 아무 값도 만들지 않고 `available: false` 로 돌려준다(가짜 데이터 금지).
 *
 * 개인정보
 * - 사업자 연락처(전화·이메일)는 대표님이 사업자와 연락하려고 쓰는 값이다. 이 화면은
 *   컨트롤 센터(대표님 Google 계정)만 열 수 있고, 화면에서는 기본으로 가려서 보여준다.
 * - 비밀번호 해시(secret_hash) 같은 인증 값은 절대 읽지 않는다(SELECT 목록에도 없다).
 */

import { resolveD1Binding, type D1Database } from "../d1/d1";
import { trafficDayKey, trafficDayKeys } from "../traffic/stats";

export type NeoraPartnerTraffic = Readonly<{ views: number; sessions: number }>;

export type NeoraPartnerRow = Readonly<{
  id: string;
  name: string;
  phone: string;
  email: string;
  referralId: string;
  /** `{id}.bizaito.com` */
  domain: string;
  domainUrl: string;
  registeredAt: string | null;
  lastLoginAt: string | null;
  today: NeoraPartnerTraffic;
  week: NeoraPartnerTraffic;
  total: NeoraPartnerTraffic;
  lastVisitAt: string | null;
}>;

export type NeoraPartnersReason = "ok" | "not-configured" | "query-failed" | "api-failed";

export type NeoraPartnersOverview = Readonly<{
  available: boolean;
  reason: NeoraPartnersReason;
  /** 실제로 어디서 읽었는가. */
  source: "d1" | "api" | "none";
  generatedAt: string;
  partners: readonly NeoraPartnerRow[];
  totals: Readonly<{ partners: number; today: NeoraPartnerTraffic; week: NeoraPartnerTraffic; total: NeoraPartnerTraffic }>;
}>;

const emptyTraffic: NeoraPartnerTraffic = Object.freeze({ views: 0, sessions: 0 });

function counter(views: unknown, sessions: unknown): NeoraPartnerTraffic {
  const toNumber = (value: unknown) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  };
  return { views: toNumber(views), sessions: toNumber(sessions) };
}

export function unavailableNeoraPartnersOverview(
  reason: NeoraPartnersReason = "not-configured",
  generatedAt: string = new Date().toISOString(),
): NeoraPartnersOverview {
  return {
    available: false,
    reason,
    source: "none",
    generatedAt,
    partners: [],
    totals: { partners: 0, today: emptyTraffic, week: emptyTraffic, total: emptyTraffic },
  };
}

function domainFor(id: string): string {
  return `${id}.bizaito.com`;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

/** KST 기준 오늘 0시·7일 전 0시를 UTC ISO 문자열로. (partner_visits.created_at 은 UTC ISO) */
export function neoraVisitWindows(now: Date | number = Date.now()): { todayStart: string; weekStart: string; todayKey: string } {
  const todayKey = trafficDayKey(now);
  const weekKey = trafficDayKeys(now, 7)[0] ?? todayKey;
  return {
    todayKey,
    todayStart: new Date(`${todayKey}T00:00:00+09:00`).toISOString(),
    weekStart: new Date(`${weekKey}T00:00:00+09:00`).toISOString(),
  };
}

type VisitAggregateRow = Readonly<{
  partner_id: string;
  today_views: number | string | null;
  week_views: number | string | null;
  total_views: number | string | null;
  today_sessions: number | string | null;
  week_sessions: number | string | null;
  total_sessions: number | string | null;
  last_at: string | null;
}>;

type PartnerRow = Readonly<{
  id: string;
  display_name: string | null;
  phone: string | null;
  email: string | null;
  referral_id: string | null;
  created_at: string | null;
  last_login_at: string | null;
}>;

async function readFromD1(
  db: D1Database,
  now: Date | number,
  generatedAt: string,
): Promise<NeoraPartnersOverview> {
  const { todayStart, weekStart } = neoraVisitWindows(now);

  const partners = await db
    .prepare(
      `SELECT id, display_name, phone, email, referral_id, created_at, last_login_at
         FROM partners
        ORDER BY created_at DESC`,
    )
    .all<PartnerRow>();

  const visits = await db
    .prepare(
      `SELECT partner_id,
              SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS today_views,
              SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS week_views,
              COUNT(*) AS total_views,
              COUNT(DISTINCT CASE WHEN created_at >= ? THEN session_id END) AS today_sessions,
              COUNT(DISTINCT CASE WHEN created_at >= ? THEN session_id END) AS week_sessions,
              COUNT(DISTINCT session_id) AS total_sessions,
              MAX(created_at) AS last_at
         FROM partner_visits
        GROUP BY partner_id`,
    )
    .bind(todayStart, weekStart, todayStart, weekStart)
    .all<VisitAggregateRow>();

  const byPartner = new Map<string, VisitAggregateRow>();
  for (const row of visits.results ?? []) {
    if (row && typeof row.partner_id === "string") byPartner.set(row.partner_id, row);
  }

  const rows: NeoraPartnerRow[] = (partners.results ?? []).map((partner) => {
    const id = asString(partner.id);
    const visit = byPartner.get(id);
    return {
      id,
      name: asString(partner.display_name),
      phone: asString(partner.phone),
      email: asString(partner.email),
      referralId: asString(partner.referral_id),
      domain: domainFor(id),
      domainUrl: `https://${domainFor(id)}`,
      registeredAt: partner.created_at ?? null,
      lastLoginAt: partner.last_login_at || null,
      today: counter(visit?.today_views, visit?.today_sessions),
      week: counter(visit?.week_views, visit?.week_sessions),
      total: counter(visit?.total_views, visit?.total_sessions),
      lastVisitAt: visit?.last_at ?? null,
    };
  });

  return {
    available: true,
    reason: "ok",
    source: "d1",
    generatedAt,
    partners: rows,
    totals: totalsOf(rows),
  };
}

function totalsOf(rows: readonly NeoraPartnerRow[]): NeoraPartnersOverview["totals"] {
  const today = { views: 0, sessions: 0 };
  const week = { views: 0, sessions: 0 };
  const total = { views: 0, sessions: 0 };
  for (const row of rows) {
    today.views += row.today.views;
    today.sessions += row.today.sessions;
    week.views += row.week.views;
    week.sessions += row.week.sessions;
    total.views += row.total.views;
    total.sessions += row.total.sessions;
  }
  return { partners: rows.length, today, week, total };
}

type ApiPartner = Readonly<Record<string, unknown>>;

/** 사업자 스튜디오가 돌려주는 `{ ok, partners: [...] }` 를 우리 모양으로 바꾼다. */
export function normalizeNeoraPartnersApi(payload: unknown, generatedAt: string): NeoraPartnersOverview | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as { ok?: unknown; partners?: unknown };
  if (record.ok === false || !Array.isArray(record.partners)) return null;

  const rows: NeoraPartnerRow[] = [];
  for (const entry of record.partners as ApiPartner[]) {
    if (!entry || typeof entry !== "object") continue;
    const id = asString(entry.id);
    if (!id) continue;
    const visits = (entry.visits ?? {}) as Record<string, unknown>;
    const pick = (key: string) => (visits[key] ?? {}) as Record<string, unknown>;
    rows.push({
      id,
      name: asString(entry.name),
      phone: asString(entry.phone),
      email: asString(entry.email),
      referralId: asString(entry.referralId ?? entry.referral_id),
      domain: asString(entry.domain) || domainFor(id),
      domainUrl: asString(entry.domainUrl) || `https://${domainFor(id)}`,
      registeredAt: asString(entry.registeredAt ?? entry.created_at) || null,
      lastLoginAt: asString(entry.lastLoginAt ?? entry.last_login_at) || null,
      today: counter(pick("today").views, pick("today").sessions),
      week: counter(pick("week").views, pick("week").sessions),
      total: counter(pick("total").views, pick("total").sessions),
      lastVisitAt: asString(entry.lastVisitAt) || null,
    });
  }

  return { available: true, reason: "ok", source: "api", generatedAt, partners: rows, totals: totalsOf(rows) };
}

/**
 * 니오라 분양 사업자 현황.
 * 실패는 모두 "연동 대기"로 돌려준다. 숫자를 지어내지 않는다.
 */
export async function readNeoraPartners(
  options: { db?: D1Database; now?: Date | number; apiUrl?: string; apiSecret?: string; fetchImpl?: typeof fetch } = {},
): Promise<NeoraPartnersOverview> {
  const now = options.now ?? Date.now();
  const generatedAt = new Date(now).toISOString();

  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const apiUrl = options.apiUrl ?? (options.db ? undefined : env.NEORA_PARTNERS_API_URL);
  const apiSecret = options.apiSecret ?? (options.db ? undefined : env.NEORA_PARTNERS_API_SECRET);

  if (apiUrl && apiSecret) {
    try {
      const fetchImpl = options.fetchImpl ?? fetch;
      const response = await fetchImpl(apiUrl, {
        method: "GET",
        headers: { authorization: `Bearer ${apiSecret}`, accept: "application/json" },
        cache: "no-store",
      });
      if (!response.ok) return unavailableNeoraPartnersOverview("api-failed", generatedAt);
      const normalized = normalizeNeoraPartnersApi(await response.json(), generatedAt);
      return normalized ?? unavailableNeoraPartnersOverview("api-failed", generatedAt);
    } catch {
      return unavailableNeoraPartnersOverview("api-failed", generatedAt);
    }
  }

  const db = options.db ?? (await resolveD1Binding("NEORA_DB"));
  if (!db) return unavailableNeoraPartnersOverview("not-configured", generatedAt);

  try {
    return await readFromD1(db, now, generatedAt);
  } catch {
    return unavailableNeoraPartnersOverview("query-failed", generatedAt);
  }
}
