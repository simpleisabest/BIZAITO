"use client";

/**
 * 자체 재방문 픽셀 클라이언트.
 *
 * - 모든 이벤트는 first-party `POST /api/pixel/event` 로만 보낸다(외부 전송 없음).
 * - 동의는 서버 쿠키가 원본이고, 화면에서는 `GET /api/pixel/consent` 로 확인한다.
 * - 확인에 실패하면 거부로 간주하고 외부 픽셀을 로드하지 않는다(Fail-Closed).
 */

import {
  deniedPixelConsent,
  type PixelConsentKind,
  type PixelConsentState,
} from "./consent";
import { loadExternalPixels, trackExternalPixel } from "./external";
import type { PixelEventName } from "./events";

const EVENT_ENDPOINT = "/api/pixel/event";
const CONSENT_ENDPOINT = "/api/pixel/consent";

export type PixelTrackOutcome = Readonly<{
  ok: boolean;
  identified: boolean;
  retargetingEligible: boolean;
}>;

type PixelBridge = {
  track: (event: PixelEventName, metadata?: Record<string, string | number | boolean>) => Promise<PixelTrackOutcome>;
  consent: () => PixelConsentState;
  refreshConsent: () => Promise<PixelConsentState>;
  setConsent: (next: Partial<Record<PixelConsentKind, boolean>>) => Promise<PixelConsentState>;
};

let started = false;
let consent: PixelConsentState = deniedPixelConsent;
let lastPath = "/";
let signupStartSentAt = 0;

function normalizeConsent(value: unknown): PixelConsentState {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return deniedPixelConsent;
  const record = value as Record<string, unknown>;
  return Object.freeze({
    analytics: record.analytics === true,
    advertising: record.advertising === true,
    marketing: record.marketing === true,
  });
}

function currentPath(): string {
  if (typeof window === "undefined") return "/";
  return window.location.pathname || "/";
}

function send(event: PixelEventName, path: string, metadata?: Record<string, string | number | boolean>): Promise<PixelTrackOutcome> {
  if (typeof window === "undefined") {
    return Promise.resolve({ ok: false, identified: false, retargetingEligible: false });
  }

  trackExternalPixel(event, path, consent);

  return fetch(EVENT_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "same-origin",
    cache: "no-store",
    keepalive: event === "page_view" || event === "signup_complete",
    body: JSON.stringify({ event, path, metadata: metadata ?? {} }),
  })
    .then(async (response) => {
      if (!response.ok) return { ok: false, identified: false, retargetingEligible: false };
      const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      return {
        ok: data.ok === true,
        identified: data.identified === true,
        retargetingEligible: data.retargetingEligible === true,
      };
    })
    .catch(() => ({ ok: false, identified: false, retargetingEligible: false }));
}

export function trackPixel(
  event: PixelEventName,
  metadata?: Record<string, string | number | boolean>,
): Promise<PixelTrackOutcome> {
  return send(event, currentPath(), metadata);
}

/** Next.js 라우터 이동 훅(instrumentation-client)에서 호출한다. */
export function trackRouteView(url: string): Promise<PixelTrackOutcome> {
  let path = url;
  try {
    path = new URL(url, typeof window === "undefined" ? "http://localhost" : window.location.origin).pathname;
  } catch {
    path = currentPath();
  }
  lastPath = path;
  return send("page_view", path);
}

export async function refreshPixelConsent(): Promise<PixelConsentState> {
  if (typeof window === "undefined") return deniedPixelConsent;
  try {
    const response = await fetch(CONSENT_ENDPOINT, {
      credentials: "same-origin",
      cache: "no-store",
      headers: { accept: "application/json" },
    });
    if (!response.ok) return deniedPixelConsent;
    const data = (await response.json()) as Record<string, unknown>;
    consent = normalizeConsent(data.consent);
  } catch {
    consent = deniedPixelConsent;
  }
  loadExternalPixels(consent);
  return consent;
}

export async function setPixelConsent(
  next: Partial<Record<PixelConsentKind, boolean>>,
): Promise<PixelConsentState> {
  if (typeof window === "undefined") return deniedPixelConsent;
  const requested: PixelConsentState = Object.freeze({
    analytics: next.analytics === true,
    advertising: next.advertising === true,
    marketing: next.marketing === true,
  });

  try {
    const response = await fetch(CONSENT_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify(requested),
    });
    if (!response.ok) {
      consent = deniedPixelConsent;
      return consent;
    }
    const data = (await response.json()) as Record<string, unknown>;
    consent = normalizeConsent(data.consent);
  } catch {
    consent = deniedPixelConsent;
  }

  loadExternalPixels(consent);
  return consent;
}

function isSignupPath(path: string): boolean {
  return /\/signup|\/sign-up|\/join|\/start/i.test(path);
}

function markSignupStart(): void {
  const now = Date.now();
  if (now - signupStartSentAt < 30_000) return;
  signupStartSentAt = now;
  void send("signup_start", currentPath(), { surface: "signup_form" });
}

function onClick(event: MouseEvent): void {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const link = target.closest("a[href], button[data-pixel-cta], a[data-pixel-cta]");
  if (!(link instanceof Element)) return;

  const explicit = link.getAttribute("data-pixel-cta");
  const href = link.getAttribute("href") ?? "";
  const isSignupLink = /\/signup|\/sign-up|\/join/i.test(href);
  if (!explicit && !isSignupLink) return;

  void send("cta_click", currentPath(), {
    surface: explicit ?? "link",
    position: (link.textContent ?? "").trim().slice(0, 80),
  });
  if (isSignupLink) markSignupStart();
}

function onFocusIn(event: FocusEvent): void {
  if (!isSignupPath(currentPath())) return;
  const target = event.target;
  if (target instanceof Element && target.closest("form")) markSignupStart();
}

function onPathChange(): void {
  const path = currentPath();
  if (path === lastPath) return;
  lastPath = path;
  void send("page_view", path);
}

export function startPixelTracking(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  lastPath = currentPath();

  const bridge: PixelBridge = {
    track: trackPixel,
    consent: () => consent,
    refreshConsent: refreshPixelConsent,
    setConsent: setPixelConsent,
  };
  (window as Window & { __pixel?: PixelBridge }).__pixel = bridge;

  void refreshPixelConsent().then(() => send("page_view", lastPath));

  const history = window.history;
  for (const method of ["pushState", "replaceState"] as const) {
    const original = history[method];
    if (typeof original !== "function") continue;
    history[method] = function patched(this: History, ...args: Parameters<History["pushState"]>) {
      const result = original.apply(this, args);
      onPathChange();
      return result;
    } as History[typeof method];
  }

  window.addEventListener("popstate", onPathChange);
  document.addEventListener("click", onClick, { capture: true, passive: true });
  document.addEventListener("focusin", onFocusIn, { passive: true });
}

/** 테스트·핫리로드용. 실제 앱에서는 호출하지 않는다. */
export function resetPixelTrackingForTest(): void {
  started = false;
  consent = deniedPixelConsent;
  lastPath = "/";
  signupStartSentAt = 0;
}
