/**
 * COMMAND CENTER — single-operator authentication core.
 *
 * Rules enforced here (all fail-closed):
 *  1. Only one verified Google account may enter: COMMAND_CENTER_ALLOWED_EMAIL
 *     (when unset, the built-in SHA-256 fingerprint of the owner's Google account).
 *     Every other identity is denied.
 *  2. There is no password, passcode, demo login or localStorage bypass.
 *  3. A request is allowed only when it carries either
 *     (a) a valid signed session cookie issued after Google ID token verification, or
 *     (b) a valid Cloudflare Access JWT for the configured application (Google IdP).
 *  4. When nothing is configured, every request is denied. No environment flag can
 *     open the console without a verified identity.
 *
 * This module has no runtime dependency (Web Crypto + fetch only) so it can run in
 * Next.js proxy/middleware, route handlers, server components and Pages Functions.
 */

/**
 * 기본 허용 계정(대표님 Google 계정)의 SHA-256 지문(소문자 16진수).
 * 공개 저장소에 개인 이메일을 평문으로 두지 않기 위해 평문 대신 이 지문과 대조한다.
 * FIX-WORLD embargo-badge.js 의 번호 해시 비교와 같은 원칙이며, 동작은 종전과 같다.
 */
const DEFAULT_ALLOWED_EMAIL_SHA256 = "12093e35284ce6a97ce3cc128df4f7304c6009d1605bc674e0e102b61406a6e2";

/** 로그인 화면에 표시할 기본 허용 계정 이름(평문 이메일 대신). */
export const DEFAULT_ALLOWED_EMAIL_LABEL = "대표님 Google 계정";

export const SESSION_COOKIE = "cc_session";
export const SESSION_TTL_SECONDS = 12 * 60 * 60;

const SESSION_VERSION = 1;
const JWKS_TTL_MS = 60 * 60 * 1000;
const CLOCK_SKEW_SECONDS = 60;

export type CommandCenterConfig = {
  allowedEmail: string;
  cookieName: string;
  sessionSecret: string | null;
  googleClientId: string | null;
  accessTeamDomain: string | null;
  accessAud: string | null;
};

export type CommandCenterActor = {
  email: string;
  via: "google-session" | "cloudflare-access";
};

export type CommandCenterDecision =
  | { ok: true; actor: CommandCenterActor }
  | { ok: false; reason: "not-configured" | "unauthenticated" | "forbidden" };

type EnvLike = Record<string, string | undefined>;

function readEnv(env?: EnvLike): EnvLike {
  if (env) return env;
  const scope = globalThis as unknown as { process?: { env?: EnvLike } };
  return scope.process?.env ?? {};
}

export function commandCenterConfig(env?: EnvLike): CommandCenterConfig {
  const source = readEnv(env);
  const secret = source.COMMAND_CENTER_SESSION_SECRET?.trim() ?? "";
  const clientId = source.COMMAND_CENTER_GOOGLE_CLIENT_ID?.trim() ?? "";
  const teamDomain = (source.CF_ACCESS_TEAM_DOMAIN?.trim() ?? "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const aud = source.CF_ACCESS_AUD?.trim() ?? "";
  return {
    allowedEmail: (source.COMMAND_CENTER_ALLOWED_EMAIL?.trim() || "").toLowerCase(),
    cookieName: SESSION_COOKIE,
    sessionSecret: secret.length >= 32 ? secret : null,
    googleClientId: /\.apps\.googleusercontent\.com$/.test(clientId) ? clientId : null,
    accessTeamDomain: /^[a-z0-9-]+\.cloudflareaccess\.com$/.test(teamDomain) ? teamDomain : null,
    accessAud: aud.length >= 16 ? aud : null,
  };
}

export function isCommandCenterConfigured(config: CommandCenterConfig): boolean {
  return Boolean(config.sessionSecret || (config.accessTeamDomain && config.accessAud));
}

export function isLoginConfigured(config: CommandCenterConfig): boolean {
  return Boolean(config.sessionSecret && config.googleClientId);
}

/* ------------------------------------------------------------------ */
/* base64url + HMAC                                                     */
/* ------------------------------------------------------------------ */

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  let hex = "";
  for (const byte of new Uint8Array(digest)) hex += byte.toString(16).padStart(2, "0");
  return hex;
}

/** 이메일이 허용된 단일 계정인지 비교한다(환경변수가 있으면 평문, 없으면 SHA-256 지문). */
export async function isAllowedEmail(email: string, config: CommandCenterConfig): Promise<boolean> {
  const candidate = email.trim().toLowerCase();
  if (!candidate) return false;
  if (config.allowedEmail) return constantTimeEqual(candidate, config.allowedEmail);
  return constantTimeEqual(await sha256Hex(candidate), DEFAULT_ALLOWED_EMAIL_SHA256);
}

/* ------------------------------------------------------------------ */
/* Session cookie                                                       */
/* ------------------------------------------------------------------ */

type SessionPayload = { v: number; email: string; iat: number; exp: number };

export async function createSessionToken(email: string, secret: string, now = Date.now()): Promise<string> {
  const issued = Math.floor(now / 1000);
  const payload: SessionPayload = {
    v: SESSION_VERSION,
    email: email.trim().toLowerCase(),
    iat: issued,
    exp: issued + SESSION_TTL_SECONDS,
  };
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(body));
  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionToken(
  token: string | undefined,
  config: CommandCenterConfig,
  now = Date.now(),
): Promise<{ email: string } | null> {
  if (!config.sessionSecret || !token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const key = await hmacKey(config.sessionSecret);
  const valid = await crypto.subtle.verify("HMAC", key, fromBase64Url(signature), encoder.encode(body));
  if (!valid) return null;
  let payload: SessionPayload;
  try {
    payload = JSON.parse(new TextDecoder().decode(fromBase64Url(body))) as SessionPayload;
  } catch {
    return null;
  }
  if (!payload || payload.v !== SESSION_VERSION) return null;
  if (typeof payload.email !== "string" || typeof payload.exp !== "number") return null;
  if (payload.exp * 1000 <= now) return null;
  if (payload.iat * 1000 > now + CLOCK_SKEW_SECONDS * 1000) return null;
  if (!(await isAllowedEmail(payload.email, config))) return null;
  return { email: payload.email.trim().toLowerCase() };
}

export function sessionCookie(token: string, maxAge = SESSION_TTL_SECONDS): string {
  return `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax; Secure`;
}

export function sessionCookieForRuntime(token: string, secure: boolean, maxAge = SESSION_TTL_SECONDS): string {
  const flags = ["Path=/", `Max-Age=${maxAge}`, "HttpOnly", "SameSite=Lax"];
  if (secure) flags.push("Secure");
  return `${SESSION_COOKIE}=${token}; ${flags.join("; ")}`;
}

export function clearedSessionCookie(secure: boolean): string {
  const flags = ["Path=/", "Max-Age=0", "HttpOnly", "SameSite=Lax"];
  if (secure) flags.push("Secure");
  return `${SESSION_COOKIE}=; ${flags.join("; ")}`;
}

export function readCookie(cookieHeader: string | null | undefined, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return undefined;
}

/* ------------------------------------------------------------------ */
/* JWT (RS256) verification                                             */
/* ------------------------------------------------------------------ */

export type Jwk = { kty?: string; kid?: string; alg?: string; use?: string; n?: string; e?: string; [key: string]: unknown };
export type JwtPayload = Record<string, unknown>;

function decodeJson(segment: string): Record<string, unknown> | null {
  try {
    const value = JSON.parse(new TextDecoder().decode(fromBase64Url(segment)));
    return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export async function verifyRs256Jwt(
  token: string,
  jwks: { keys?: Jwk[] } | Jwk[],
  options: { issuer?: string | string[]; audience?: string | string[]; now?: number },
): Promise<JwtPayload | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [headerSegment, payloadSegment, signatureSegment] = parts;
  const header = decodeJson(headerSegment);
  const payload = decodeJson(payloadSegment);
  if (!header || !payload) return null;
  if (header.alg !== "RS256" || header.typ !== "JWT") return null;
  const kid = typeof header.kid === "string" ? header.kid : undefined;
  const keys = Array.isArray(jwks) ? jwks : Array.isArray(jwks.keys) ? jwks.keys : [];
  const candidate = keys.find((key) => key && key.kty === "RSA" && (!kid || key.kid === kid));
  if (!candidate?.n || !candidate?.e) return null;

  let cryptoKey: CryptoKey;
  try {
    cryptoKey = await crypto.subtle.importKey(
      "jwk",
      { kty: "RSA", n: candidate.n, e: candidate.e, alg: "RS256", ext: true },
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
  } catch {
    return null;
  }
  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    fromBase64Url(signatureSegment),
    encoder.encode(`${headerSegment}.${payloadSegment}`),
  );
  if (!valid) return null;

  const now = Math.floor((options.now ?? Date.now()) / 1000);
  const exp = typeof payload.exp === "number" ? payload.exp : null;
  const nbf = typeof payload.nbf === "number" ? payload.nbf : null;
  if (exp !== null && exp + CLOCK_SKEW_SECONDS < now) return null;
  if (nbf !== null && nbf - CLOCK_SKEW_SECONDS > now) return null;
  if (options.issuer) {
    const issuers = Array.isArray(options.issuer) ? options.issuer : [options.issuer];
    if (typeof payload.iss !== "string" || !issuers.includes(payload.iss)) return null;
  }
  if (options.audience) {
    const audiences = Array.isArray(options.audience) ? options.audience : [options.audience];
    const tokenAud = payload.aud;
    const matches = Array.isArray(tokenAud)
      ? tokenAud.some((value) => typeof value === "string" && audiences.includes(value))
      : typeof tokenAud === "string" && audiences.includes(tokenAud);
    if (!matches) return null;
  }
  return payload;
}

type JwksCacheEntry = { keys: Jwk[]; fetchedAt: number };
const jwksCache = new Map<string, JwksCacheEntry>();

export async function fetchJwks(url: string, now = Date.now()): Promise<Jwk[]> {
  const cached = jwksCache.get(url);
  if (cached && now - cached.fetchedAt < JWKS_TTL_MS) return cached.keys;
  const response = await fetch(url, { headers: { accept: "application/json" }, cache: "no-store" });
  if (!response.ok) throw new Error(`JWKS fetch failed: ${response.status}`);
  const body = (await response.json()) as { keys?: Jwk[] };
  const keys = Array.isArray(body.keys) ? body.keys : [];
  if (!keys.length) throw new Error("JWKS empty");
  jwksCache.set(url, { keys, fetchedAt: now });
  return keys;
}

/* ------------------------------------------------------------------ */
/* Google ID token                                                      */
/* ------------------------------------------------------------------ */

const GOOGLE_ISSUERS = ["accounts.google.com", "https://accounts.google.com"];
const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";

export async function verifyGoogleIdToken(
  idToken: string,
  config: CommandCenterConfig,
  now = Date.now(),
): Promise<{ email: string } | null> {
  if (!config.googleClientId) return null;
  let keys: Jwk[];
  try {
    keys = await fetchJwks(GOOGLE_JWKS_URL, now);
  } catch {
    return null;
  }
  const payload = await verifyRs256Jwt(idToken, keys, {
    issuer: GOOGLE_ISSUERS,
    audience: config.googleClientId,
    now,
  });
  if (!payload) return null;
  if (payload.email_verified !== true && payload.email_verified !== "true") return null;
  if (typeof payload.email !== "string") return null;
  const email = payload.email.trim().toLowerCase();
  if (!(await isAllowedEmail(email, config))) return null;
  if (typeof payload.sub !== "string" || !payload.sub) return null;
  return { email };
}

/* ------------------------------------------------------------------ */
/* Cloudflare Access                                                    */
/* ------------------------------------------------------------------ */

export function cloudflareAccessJwksUrl(teamDomain: string): string {
  return `https://${teamDomain}/cdn-cgi/access/certs`;
}

export async function verifyCloudflareAccess(
  jwt: string | null | undefined,
  config: CommandCenterConfig,
  now = Date.now(),
): Promise<{ email: string } | null> {
  if (!jwt || !config.accessTeamDomain || !config.accessAud) return null;
  let keys: Jwk[];
  try {
    keys = await fetchJwks(cloudflareAccessJwksUrl(config.accessTeamDomain), now);
  } catch {
    return null;
  }
  const payload = await verifyRs256Jwt(jwt, keys, {
    issuer: `https://${config.accessTeamDomain}`,
    audience: config.accessAud,
    now,
  });
  if (!payload) return null;
  if (typeof payload.email !== "string") return null;
  const email = payload.email.trim().toLowerCase();
  if (!(await isAllowedEmail(email, config))) return null;
  return { email };
}

/* ------------------------------------------------------------------ */
/* Request authorization                                                */
/* ------------------------------------------------------------------ */

export type AuthorizationInput = {
  cookieHeader?: string | null;
  accessJwt?: string | null;
};

export async function authorizeCommandCenter(
  input: AuthorizationInput,
  config: CommandCenterConfig,
  now = Date.now(),
): Promise<CommandCenterDecision> {
  if (!isCommandCenterConfigured(config)) return { ok: false, reason: "not-configured" };
  const token = readCookie(input.cookieHeader, config.cookieName);
  const session = await verifySessionToken(token, config, now);
  if (session) return { ok: true, actor: { email: session.email, via: "google-session" } };
  const access = await verifyCloudflareAccess(input.accessJwt, config, now);
  if (access) return { ok: true, actor: { email: access.email, via: "cloudflare-access" } };
  return { ok: false, reason: "unauthenticated" };
}

/** True when the request may create a session (same-origin form post). */
export function isSameOrigin(origin: string | null, host: string | null, protocol = "https"): boolean {
  if (!origin || !host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.host === host && (parsed.protocol === `${protocol}:` || parsed.protocol === "https:" || parsed.protocol === "http:");
  } catch {
    return false;
  }
}
