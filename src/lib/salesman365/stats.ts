/**
 * DB 수집 통계 — 사이트별·언어(locale)별 유입/수집 건수.
 *
 * 2026-12-10 대표님 지시: 커맨드 센터 미니앱(`bizaito-ops`)과 매일 아침 6시 브리핑이
 * 나라별·사이트별 현황을 바로 당겨올 수 있게 통계 엔드포인트를 열어 둔다.
 *
 * 개인정보
 * - 집계값(건수)만 돌려준다. 이름·이메일·연락처는 절대 포함하지 않는다.
 * - 접근은 ① 커맨드 센터(대표님 Google 계정) 세션 또는 ② `LEADS_STATS_TOKEN` 베어러 토큰.
 *   토큰이 설정되지 않았으면 세션만 허용한다.
 *
 * 확장
 * - `bySource`는 지금 `salesman365` 하나다. 다른 사이트가 같은 표(site 컬럼)로 쌓이면
 *   그대로 함께 집계된다.
 */
import { resolveD1 } from "@/lib/d1/d1";
import { getCommandCenterActor } from "@/lib/command-center/guard";

import { ensureSalesman365LeadTable } from "./leads";

export type LeadStats = {
  site: string;
  generatedAt: string;
  sources: readonly string[];
  totals: {
    all: number;
    last7Days: number;
    last30Days: number;
    marketingConsent: number;
  };
  bySource: { source: string; count: number }[];
  byLocale: { locale: string; count: number }[];
  byDay: { date: string; count: number }[];
  byIndustry: { industry: string; count: number }[];
};

const SITE = "www.bizaito.com";

async function rows<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await resolveD1();
  const result = await db.prepare(sql).bind(...params).all<T>();
  return result.results ?? [];
}

export async function readLeadStats(): Promise<LeadStats | null> {
  try {
    await ensureSalesman365LeadTable();
    const [total] = await rows<{ c: number; consent: number }>(
      "SELECT COUNT(*) AS c, COALESCE(SUM(marketing_consent), 0) AS consent FROM salesman365_leads",
    );
    const [recent7] = await rows<{ c: number }>(
      "SELECT COUNT(*) AS c FROM salesman365_leads WHERE created_at >= datetime('now','-7 days')",
    );
    const [recent30] = await rows<{ c: number }>(
      "SELECT COUNT(*) AS c FROM salesman365_leads WHERE created_at >= datetime('now','-30 days')",
    );

    const byLocale = await rows<{ locale: string | null; count: number }>(
      "SELECT COALESCE(NULLIF(locale,''),'unknown') AS locale, COUNT(*) AS count FROM salesman365_leads GROUP BY locale ORDER BY count DESC LIMIT 40",
    );
    const byDay = await rows<{ date: string; count: number }>(
      "SELECT substr(created_at,1,10) AS date, COUNT(*) AS count FROM salesman365_leads GROUP BY date ORDER BY date DESC LIMIT 30",
    );
    const byIndustry = await rows<{ industry: string | null; count: number }>(
      "SELECT COALESCE(NULLIF(industry,''),'미입력') AS industry, COUNT(*) AS count FROM salesman365_leads GROUP BY industry ORDER BY count DESC LIMIT 20",
    );
    // 2026-12-10: `/seo-audit` 진단 신청이 같은 표에 쌓인다. 컬럼이 없는 옛 표에서는
    // 조회가 실패하므로, 그때는 예전처럼 한 줄(salesman365)로만 센다.
    const bySource = await rows<{ source: string | null; count: number }>(
      "SELECT COALESCE(NULLIF(source,''),'salesman365') AS source, COUNT(*) AS count FROM salesman365_leads GROUP BY source ORDER BY count DESC LIMIT 20",
    ).catch(() => []);

    return {
      site: SITE,
      generatedAt: new Date().toISOString(),
      sources: bySource.length > 0 ? bySource.map((row) => row.source ?? "salesman365") : ["salesman365"],
      totals: {
        all: Number(total?.c ?? 0),
        last7Days: Number(recent7?.c ?? 0),
        last30Days: Number(recent30?.c ?? 0),
        marketingConsent: Number(total?.consent ?? 0),
      },
      bySource:
        bySource.length > 0
          ? bySource.map((row) => ({ source: row.source ?? "salesman365", count: Number(row.count) }))
          : [{ source: "salesman365", count: Number(total?.c ?? 0) }],
      byLocale: byLocale.map((row) => ({ locale: row.locale ?? "unknown", count: Number(row.count) })),
      byDay: byDay.map((row) => ({ date: row.date, count: Number(row.count) })),
      byIndustry: byIndustry.map((row) => ({ industry: row.industry ?? "미입력", count: Number(row.count) })),
    };
  } catch {
    return null;
  }
}

export async function canReadLeadStats(request: Request): Promise<boolean> {
  const token = process.env.LEADS_STATS_TOKEN;
  if (token) {
    const header = request.headers.get("authorization") ?? "";
    const bearer = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
    const query = new URL(request.url).searchParams.get("token") ?? "";
    if (bearer === token || query === token) return true;
  }
  const actor = await getCommandCenterActor();
  return Boolean(actor);
}
