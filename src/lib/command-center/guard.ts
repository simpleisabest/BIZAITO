import "server-only";

import { cookies, headers } from "next/headers";

import {
  authorizeCommandCenter,
  commandCenterConfig,
  DEFAULT_ALLOWED_EMAIL_LABEL,
  isCommandCenterConfigured,
  isLoginConfigured,
  type CommandCenterActor,
} from "./core";

/**
 * Server-side guard for the Command Center.
 *
 * Every server component and API route that serves operator data must call
 * `requireCommandCenter()`. It returns the verified operator or throws
 * `CommandCenterError`, which callers translate into 403 (API) or a redirect to
 * the Google-only login screen (page). It never falls back to a password, token,
 * demo account or client-supplied flag.
 */
export class CommandCenterError extends Error {
  readonly status = 403;
  readonly reason: "not-configured" | "unauthenticated" | "forbidden";

  constructor(reason: "not-configured" | "unauthenticated" | "forbidden") {
    super(`COMMAND_CENTER_${reason.toUpperCase()}`);
    this.name = "CommandCenterError";
    this.reason = reason;
  }
}

export async function getCommandCenterActor(): Promise<CommandCenterActor | null> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const decision = await authorizeCommandCenter(
    {
      cookieHeader: cookieStore.toString(),
      accessJwt: headerStore.get("cf-access-jwt-assertion"),
    },
    commandCenterConfig(),
  );
  return decision.ok ? decision.actor : null;
}

export async function requireCommandCenter(): Promise<CommandCenterActor> {
  const config = commandCenterConfig();
  if (!isCommandCenterConfigured(config)) throw new CommandCenterError("not-configured");
  const actor = await getCommandCenterActor();
  if (!actor) throw new CommandCenterError("unauthenticated");
  return actor;
}

/** Status object for the login screen and health checks. Never exposes secrets. */
export function commandCenterStatus() {
  const config = commandCenterConfig();
  return {
    configured: isCommandCenterConfigured(config),
    loginConfigured: isLoginConfigured(config),
    allowedEmail: config.allowedEmail || DEFAULT_ALLOWED_EMAIL_LABEL,
    accessConfigured: Boolean(config.accessTeamDomain && config.accessAud),
  };
}

const denialHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  Vary: "Cookie, Cf-Access-Jwt-Assertion",
};

export function commandCenterJsonDenied(error: unknown): Response {
  const reason = error instanceof CommandCenterError ? error.reason : "unauthenticated";
  return Response.json(
    { ok: false, error: "COMMAND_CENTER_REQUIRED", reason },
    { status: reason === "not-configured" ? 503 : 403, headers: denialHeaders },
  );
}
