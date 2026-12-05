/**
 * 픽셀 API 요청 처리(프레임워크 비의존).
 *
 * 규칙
 * - 동의 쿠키가 없거나 깨졌으면 모든 목적 거부로 처리한다(Fail-Closed).
 * - 동의가 없으면 "익명 집계"만 남기고 방문자 ID·리타게팅 자격을 만들지 않는다.
 * - 동의가 철회되면 방문자 쿠키를 즉시 지운다.
 * - 이메일·전화·이름·IP 는 받지도 저장하지도 않는다.
 */

import {
  PIXEL_CONSENT_COOKIE,
  PIXEL_CONSENT_MAX_AGE,
  PIXEL_VISITOR_COOKIE,
  PIXEL_VISITOR_MAX_AGE,
  deniedPixelConsent,
  evaluatePixelEligibility,
  parsePixelConsent,
  serializePixelConsent,
  type PixelConsentState,
} from "./consent";
import {
  normalizePixelEvent,
  normalizePixelPath,
  pixelEvents,
  sanitizePixelMetadata,
} from "./events";
import { pixelStats, recordPixelEvent } from "./sink";
import { resolvedExternalPixelConfig } from "./external";

const MAX_BODY_BYTES = 4096;
const VISITOR_PATTERN = /^pxv_[a-zA-Z0-9]{8,64}$/;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_EVENTS = 120;
const RATE_LIMIT_CONSENT = 30;

export type PixelCookieDirective = Readonly<{
  name: string;
  value: string;
  maxAge: number;
  secure: boolean;
}>;

export type PixelResponseSpec = Readonly<{
  status: number;
  body: Readonly<Record<string, unknown>>;
  cookies: readonly PixelCookieDirective[];
}>;

type RateBucket = { windowStart: number; count: number };
const rateBuckets: Record<string, RateBucket> = {};

function takeRateToken(kind: string, limit: number, now = Date.now()): boolean {
  const bucket = rateBuckets[kind] ?? { windowStart: now, count: 0 };
  if (now - bucket.windowStart >= RATE_WINDOW_MS) {
    bucket.windowStart = now;
    bucket.count = 0;
  }
  bucket.count += 1;
  rateBuckets[kind] = bucket;
  return bucket.count <= limit;
}

export function resetPixelRateLimits(): void {
  for (const key of Object.keys(rateBuckets)) delete rateBuckets[key];
}

function readCookieHeader(request: Request): Record<string, string> {
  const header = request.headers.get("cookie");
  if (!header) return {};
  const jar: Record<string, string> = {};
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index <= 0) continue;
    const name = part.slice(0, index).trim();
    if (name.length === 0 || name.length > 64) continue;
    jar[name] = part.slice(index + 1).trim();
  }
  return jar;
}

export function readPixelConsentFromRequest(request: Request): PixelConsentState {
  return parsePixelConsent(readCookieHeader(request)[PIXEL_CONSENT_COOKIE]);
}

function readVisitorFromRequest(request: Request): string | null {
  const value = readCookieHeader(request)[PIXEL_VISITOR_COOKIE];
  if (typeof value !== "string" || !VISITOR_PATTERN.test(value)) return null;
  return value;
}

function isSecureRequest(request: Request): boolean {
  try {
    const url = new URL(request.url);
    if (url.protocol === "https:") return true;
  } catch {
    // 아래 헤더 판정으로 넘어간다.
  }
  return (request.headers.get("x-forwarded-proto") ?? "").split(",")[0]?.trim() === "https";
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  let originHost: string;
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    originHost = parsed.host;
  } catch {
    return false;
  }
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "")
    .split(",")[0]
    ?.trim();
  return Boolean(host) && originHost === host;
}

async function readBodyLimited(request: Request): Promise<string | null> {
  const declared = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return null;
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return null;
  return text;
}

export function createVisitorId(): string {
  const random =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID().replace(/-/g, "")
      : Math.random().toString(36).slice(2).padEnd(24, "0");
  return `pxv_${random.slice(0, 48)}`;
}

function consentCookie(value: string, secure: boolean): PixelCookieDirective {
  return { name: PIXEL_CONSENT_COOKIE, value, maxAge: PIXEL_CONSENT_MAX_AGE, secure };
}

function visitorCookie(value: string, secure: boolean): PixelCookieDirective {
  return { name: PIXEL_VISITOR_COOKIE, value, maxAge: PIXEL_VISITOR_MAX_AGE, secure };
}

export function pixelStatus(request: Request): PixelResponseSpec {
  const consent = readPixelConsentFromRequest(request);
  const eligibility = evaluatePixelEligibility(consent);
  return {
    status: 200,
    cookies: [],
    body: {
      ok: true,
      endpoint: "/api/pixel/event",
      policy: "fail-closed",
      events: pixelEvents,
      consent,
      identified: eligibility.identified,
      retargetingEligible: eligibility.retargetingEligible,
      messagingEligible: eligibility.messagingEligible,
      visitor: readVisitorFromRequest(request) ? "present" : "none",
      externalPixels: {
        meta: Boolean(resolvedExternalPixelConfig().meta),
        ga4: Boolean(resolvedExternalPixelConfig().ga4),
      },
      stats: pixelStats(),
    },
  };
}

export async function handlePixelEventRequest(request: Request): Promise<PixelResponseSpec> {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD") return pixelStatus(request);
  if (method !== "POST") {
    return { status: 405, cookies: [], body: { ok: false, error: "method_not_allowed" } };
  }

  if (!isSameOrigin(request)) {
    return { status: 403, cookies: [], body: { ok: false, error: "origin_rejected" } };
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return { status: 415, cookies: [], body: { ok: false, error: "json_required" } };
  }

  if (!takeRateToken("event", RATE_LIMIT_EVENTS)) {
    return { status: 429, cookies: [], body: { ok: false, error: "rate_limited" } };
  }

  const raw = await readBodyLimited(request);
  if (raw === null) {
    return { status: 413, cookies: [], body: { ok: false, error: "payload_too_large" } };
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return { status: 400, cookies: [], body: { ok: false, error: "invalid_json" } };
  }

  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return { status: 400, cookies: [], body: { ok: false, error: "invalid_payload" } };
  }

  const input = payload as Record<string, unknown>;
  const event = normalizePixelEvent(input.event);
  if (!event) {
    return {
      status: 400,
      cookies: [],
      body: { ok: false, error: "unknown_event", allowed: pixelEvents },
    };
  }

  const secure = isSecureRequest(request);
  const consent = readPixelConsentFromRequest(request);
  const eligibility = evaluatePixelEligibility(consent);
  const path = normalizePixelPath(input.path ?? input.route ?? input.referrer);
  const metadata = sanitizePixelMetadata(input.metadata);
  const existingVisitor = readVisitorFromRequest(request);
  const visitorId = eligibility.identified ? existingVisitor ?? createVisitorId() : null;
  const returning = Boolean(visitorId && existingVisitor);

  const record = recordPixelEvent({
    event,
    path,
    consent,
    identified: eligibility.identified,
    retargetingEligible: eligibility.retargetingEligible,
    visitorId,
    returning,
    metadata,
  });

  const cookies: PixelCookieDirective[] = [];
  if (visitorId && !existingVisitor) cookies.push(visitorCookie(visitorId, secure));
  if (!visitorId && existingVisitor) {
    cookies.push({ name: PIXEL_VISITOR_COOKIE, value: "", maxAge: 0, secure });
  }

  if (returning && event === "page_view") {
    recordPixelEvent({
      event: "revisit",
      path,
      consent,
      identified: eligibility.identified,
      retargetingEligible: eligibility.retargetingEligible,
      visitorId,
      returning: true,
      metadata,
    });
  }

  return {
    status: 200,
    cookies,
    body: {
      ok: true,
      recorded: true,
      id: record.id,
      event: record.event,
      identified: eligibility.identified,
      retargetingEligible: eligibility.retargetingEligible,
      messagingEligible: eligibility.messagingEligible,
      returning,
      consent,
    },
  };
}

/** 동의 기록 API. 본문에 명시된 목적만 true 로 저장하고 나머지는 거부로 저장한다. */
export async function handlePixelConsentRequest(request: Request): Promise<PixelResponseSpec> {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD") {
    const consent = readPixelConsentFromRequest(request);
    const eligibility = evaluatePixelEligibility(consent);
    return {
      status: 200,
      cookies: [],
      body: { ok: true, consent, identified: eligibility.identified, retargetingEligible: eligibility.retargetingEligible, messagingEligible: eligibility.messagingEligible },
    };
  }

  if (method !== "POST") {
    return { status: 405, cookies: [], body: { ok: false, error: "method_not_allowed" } };
  }

  if (!isSameOrigin(request)) {
    return { status: 403, cookies: [], body: { ok: false, error: "origin_rejected" } };
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return { status: 415, cookies: [], body: { ok: false, error: "json_required" } };
  }

  if (!takeRateToken("consent", RATE_LIMIT_CONSENT)) {
    return { status: 429, cookies: [], body: { ok: false, error: "rate_limited" } };
  }

  const raw = await readBodyLimited(request);
  if (raw === null) {
    return { status: 413, cookies: [], body: { ok: false, error: "payload_too_large" } };
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return { status: 400, cookies: [], body: { ok: false, error: "invalid_json" } };
  }

  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return { status: 400, cookies: [], body: { ok: false, error: "invalid_payload" } };
  }

  const input = payload as Record<string, unknown>;
  const next: PixelConsentState = Object.freeze({
    analytics: input.analytics === true,
    advertising: input.advertising === true,
    marketing: input.marketing === true,
  });
  const eligibility = evaluatePixelEligibility(next);
  const secure = isSecureRequest(request);

  const cookies: PixelCookieDirective[] = [
    consentCookie(serializePixelConsent(next), secure),
  ];
  if (!eligibility.identified) {
    cookies.push({ name: PIXEL_VISITOR_COOKIE, value: "", maxAge: 0, secure });
  }

  return {
    status: 200,
    cookies,
    body: {
      ok: true,
      consent: next,
      identified: eligibility.identified,
      retargetingEligible: eligibility.retargetingEligible,
      messagingEligible: eligibility.messagingEligible,
    },
  };
}

export { deniedPixelConsent };
