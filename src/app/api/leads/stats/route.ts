import { NextResponse } from "next/server";

import { canReadLeadStats, readLeadStats } from "@/lib/salesman365/stats";

/**
 * GET /api/leads/stats — 사이트·언어별 DB 수집 통계 (집계값만).
 *
 * 접근: 커맨드 센터(대표님 Google 계정) 세션 또는 `Authorization: Bearer $LEADS_STATS_TOKEN`.
 * 응답:
 *   { ok, site, generatedAt, totals, bySource, byLocale, byDay, byIndustry }
 *
 * 2026-12-10 대표님 지시 — 커맨드 센터 미니앱(bizaito-ops)과 매일 오전 6시 브리핑이
 * 이 주소 하나로 나라별·사이트별 현황을 당겨 쓴다.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await canReadLeadStats(request))) {
    return NextResponse.json(
      { ok: false, message: "조회 권한이 없습니다. 커맨드 센터에서 로그인하거나 통계 토큰을 사용해 주세요." },
      { status: 401 },
    );
  }

  const stats = await readLeadStats();
  if (!stats) {
    return NextResponse.json(
      { ok: false, message: "통계 저장소(D1)를 읽지 못했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 503 },
    );
  }

  return NextResponse.json(
    { ok: true, ...stats },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );
}
