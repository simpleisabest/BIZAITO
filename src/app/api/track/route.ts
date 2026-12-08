import { isKnownTrafficHost } from "@/config/admin/traffic-sites";
import { isTrafficVisitorId, normalizeTrafficHost, normalizeTrafficPath } from "@/lib/traffic/stats";
import { recordTraffic } from "@/lib/traffic/store";

/**
 * 1차 접속 트래킹 엔드포인트.
 *
 * - 같은 도메인의 화면이 페이지를 열 때 한 번 보낸다(`src/lib/traffic/client.ts`).
 * - 우리 사이트 호스트만 받는다. 등록되지 않은 호스트·경로는 집계하지 않는다.
 * - 저장은 Cloudflare D1. D1이 없으면 아무것도 만들지 않고 202로 돌려보낸다(가짜 숫자 금지).
 * - IP·User-Agent·쿠키를 저장하지 않는다. 브라우저가 만든 불투명 ID는 날짜별 해시로 바꿔 남긴다.
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BODY_CHARS = 1024;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_PER_VISITOR = 90;
const RATE_LIMIT_MAX_KEYS = 5_000;

const recentHits = new Map<string, { count: number; windowStart: number }>();

function corsHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store, max-age=0",
    Vary: "Origin",
  };
}

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...corsHeaders() },
  });
}

/** 방문자 단위 요청 제한. 메모리에만 두고 저장하지 않는다. */
function allowRequest(visitorId: string, now: number): boolean {
  if (recentHits.size > RATE_LIMIT_MAX_KEYS) recentHits.clear();
  const entry = recentHits.get(visitorId);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    recentHits.set(visitorId, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_PER_VISITOR) return false;
  entry.count += 1;
  return true;
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function POST(request: Request): Promise<Response> {
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_CHARS) {
    return json(413, { ok: false, error: "payload_too_large" });
  }

  let raw = "";
  try {
    raw = await request.text();
  } catch {
    return json(400, { ok: false, error: "invalid_body" });
  }
  if (raw.length > MAX_BODY_CHARS) return json(413, { ok: false, error: "payload_too_large" });

  let payload: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return json(400, { ok: false, error: "invalid_body" });
    }
    payload = parsed as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, error: "invalid_body" });
  }

  const site = normalizeTrafficHost(payload.site);
  const path = normalizeTrafficPath(payload.path);
  const visitor = payload.visitor;

  if (!site || !isKnownTrafficHost(site)) return json(400, { ok: false, error: "unknown_site" });
  if (!path) return json(400, { ok: false, error: "invalid_path" });
  if (!isTrafficVisitorId(visitor)) return json(400, { ok: false, error: "invalid_visitor" });

  if (!allowRequest(visitor, Date.now())) {
    return json(429, { ok: false, error: "rate_limited" });
  }

  const result = await recordTraffic({ host: site, path, visitorId: visitor });

  if (result.persisted) return json(200, { ok: true, recorded: true });

  // 저장소가 아직 붙지 않은 상태(바인딩 전)나 쓰기 실패는 브라우저가 재시도할 일이 아니다.
  return json(202, { ok: true, recorded: false, reason: result.reason });
}
