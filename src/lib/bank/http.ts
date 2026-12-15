import { NextResponse } from "next/server";

/**
 * 비밀 프롬프트 뱅크 API 공통 — 레이트 리밋과 한국어 오류 응답.
 *
 * 인메모리 카운터라 Worker 인스턴스마다 따로 센다. 완벽한 방어가 아니라
 * 같은 화면에서 연타하는 실수와 단순 반복 요청을 막는 용도다.
 */
const hits = new Map<string, number[]>();

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "anonymous";
}

export function rateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 3000) hits.clear();
  return false;
}

export function fail(status: number, code: string, message: string) {
  return NextResponse.json({ ok: false, code, message }, { status });
}

export async function readJson<T>(request: Request): Promise<T | null> {
  return (await request.json().catch(() => null)) as T | null;
}
