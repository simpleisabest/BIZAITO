import { NextResponse } from "next/server";

import {
  commandCenterConfig,
  createSessionToken,
  isLoginConfigured,
  isSameOrigin,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  verifyGoogleIdToken,
} from "@/lib/command-center/core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const attempts = new Map<string, { count: number; resetAt: number }>();

function clientKey(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

function throttled(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

const noStore = { "Cache-Control": "private, no-store, max-age=0", Vary: "Cookie, Origin" };

function isSecureRequest(request: Request): boolean {
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return true;
  }
}

/** Google ID token → HttpOnly session cookie. The only way in. */
export async function POST(request: Request) {
  const config = commandCenterConfig();
  if (!isLoginConfigured(config)) {
    return NextResponse.json({ ok: false, error: "COMMAND_CENTER_LOCKED" }, { status: 503, headers: noStore });
  }
  if (!isSameOrigin(request.headers.get("origin"), request.headers.get("host"))) {
    return NextResponse.json({ ok: false, error: "COMMAND_CENTER_ORIGIN_DENIED" }, { status: 403, headers: noStore });
  }
  if (throttled(clientKey(request))) {
    return NextResponse.json({ ok: false, error: "COMMAND_CENTER_TOO_MANY_ATTEMPTS" }, { status: 429, headers: noStore });
  }

  const body = (await request.json().catch(() => null)) as { credential?: unknown } | null;
  const credential = typeof body?.credential === "string" ? body.credential : "";
  if (!credential || credential.length > 8192) {
    return NextResponse.json({ ok: false, error: "COMMAND_CENTER_INVALID_REQUEST" }, { status: 400, headers: noStore });
  }

  const verified = await verifyGoogleIdToken(credential, config);
  if (!verified) {
    return NextResponse.json({ ok: false, error: "COMMAND_CENTER_ACCESS_DENIED" }, { status: 401, headers: noStore });
  }

  const token = await createSessionToken(verified.email, config.sessionSecret!);
  const response = NextResponse.json({ ok: true, email: verified.email }, { headers: noStore });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request.headers.get("origin"), request.headers.get("host"))) {
    return NextResponse.json({ ok: false, error: "COMMAND_CENTER_ORIGIN_DENIED" }, { status: 403, headers: noStore });
  }
  const response = NextResponse.json({ ok: true }, { headers: noStore });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
