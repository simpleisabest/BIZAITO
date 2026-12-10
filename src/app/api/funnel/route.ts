import { NextResponse } from "next/server";

import { resolveD1Binding } from "@/lib/d1/d1";

/**
 * `seo.bizaito.com` 자체 이탈 분석 픽셀 — 2026-12-10 대표님 지시.
 *
 * - 외부 분석 도구 없이 0원으로 돌린다(Cloudflare D1 `bizaito-traffic` 의 `seo_funnel_events` 표).
 * - 어느 단계에서 손님이 나가는지(진단 시작 → 결과 → 비교 → 가치 사다리 → 견적 신청)만 센다.
 * - 개인정보는 받지 않는다: 단계 이름·경로·유입 경로·스크롤 깊이만.
 * - QA(자동화 브라우저)는 클라이언트에서 아예 보내지 않으므로 테스트 행이 쌓이지 않는다.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Payload = {
  event?: string;
  step?: string;
  path?: string;
  meta?: Record<string, string | number | boolean | null>;
};

const ALLOWED_EVENTS = new Set([
  "audit_start",
  "audit_done",
  "audit_error",
  "compare_start",
  "compare_done",
  "verify_click",
  "gallery_open",
  "ladder_view",
  "ladder_click",
  "plan_view",
  "apply_start",
  "apply_submit",
  "leave",
  "view",
]);

const MAX_TEXT = 80;

function clean(value: unknown): string {
  return typeof value === "string" ? value.slice(0, MAX_TEXT) : "";
}

export async function POST(request: Request) {
  let body: Payload;
  try {
    body = (await request.json()) as Payload;
  } catch {
    return NextResponse.json({ ok: false, message: "bad_json" }, { status: 400 });
  }

  const event = clean(body.event);
  if (!ALLOWED_EVENTS.has(event)) {
    return NextResponse.json({ ok: false, message: "unknown_event" }, { status: 400 });
  }

  const db = await resolveD1Binding("DB");
  if (!db) {
    // 바인딩이 없으면 조용히 성공으로 돌려준다(방문자 화면을 방해하지 않는다).
    return NextResponse.json({ ok: true, stored: false });
  }

  const step = clean(body.step);
  const path = clean(body.path);
  const metaJson = JSON.stringify(body.meta ?? {}).slice(0, 400);

  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS seo_funnel_events (
           id INTEGER PRIMARY KEY AUTOINCREMENT,
           created_at TEXT NOT NULL DEFAULT (datetime('now')),
           event TEXT NOT NULL,
           step TEXT,
           path TEXT,
           meta TEXT
         )`,
      )
      .run();
    await db
      .prepare("INSERT INTO seo_funnel_events (event, step, path, meta) VALUES (?, ?, ?, ?)")
      .bind(event, step, path, metaJson)
      .run();
  } catch {
    // 저장 실패가 방문자 화면을 막지 않는다.
    return NextResponse.json({ ok: true, stored: false });
  }

  return NextResponse.json({ ok: true, stored: true });
}

export async function GET() {
  return NextResponse.json({ ok: false, message: "method_not_allowed" }, { status: 405 });
}
