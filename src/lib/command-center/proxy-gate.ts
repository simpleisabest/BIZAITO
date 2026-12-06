import { NextResponse, type NextRequest } from "next/server";

import { authorizeCommandCenter, commandCenterConfig } from "./core";

/**
 * Edge/proxy gate for the Command Center.
 *
 * - API routes under the guarded prefixes answer 403 (or 503 while the console is
 *   unconfigured) instead of leaking data.
 * - Pages redirect to the Google-only login screen and come back afterwards.
 * - The login screen and its session endpoint are never redirected by this gate.
 */
export type CommandCenterPaths = {
  pagePrefixes: readonly string[];
  apiPrefixes: readonly string[];
  loginPath: string;
};

function matches(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isCommandCenterGuardedPath(pathname: string, paths: CommandCenterPaths): boolean {
  if (matches(pathname, paths.loginPath)) return false;
  if (matches(pathname, `${paths.loginPath}/session`)) return false;
  return [...paths.apiPrefixes, ...paths.pagePrefixes].some((prefix) => matches(pathname, prefix));
}

export async function guardCommandCenterRequest(
  request: NextRequest,
  paths: CommandCenterPaths,
): Promise<NextResponse | null> {
  const pathname = request.nextUrl.pathname;
  if (!isCommandCenterGuardedPath(pathname, paths)) return null;

  const decision = await authorizeCommandCenter(
    {
      cookieHeader: request.headers.get("cookie"),
      accessJwt: request.headers.get("cf-access-jwt-assertion"),
    },
    commandCenterConfig(),
  );
  if (decision.ok) return null;

  const status = decision.reason === "not-configured" ? 503 : 403;
  const headers = {
    "Cache-Control": "private, no-store, max-age=0",
    Vary: "Cookie, Cf-Access-Jwt-Assertion",
    "X-Robots-Tag": "noindex, nofollow",
  };
  if (paths.apiPrefixes.some((prefix) => matches(pathname, prefix))) {
    return NextResponse.json({ ok: false, error: "COMMAND_CENTER_REQUIRED", reason: decision.reason }, { status, headers });
  }

  const target = request.nextUrl.clone();
  target.pathname = paths.loginPath;
  target.search = `?next=${encodeURIComponent(`${pathname}${request.nextUrl.search}`)}`;
  return NextResponse.redirect(target, { status: 307, headers });
}
