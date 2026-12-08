"use client";

/**
 * 1차 접속 트래킹 클라이언트.
 *
 * - 우리 도메인의 `POST /api/track` 으로만 보낸다(외부 분석 서비스 없음).
 * - 방문자 ID는 브라우저가 만든 불투명 난수다. 이름·이메일·IP·쿠키 값은 보내지 않는다.
 * - Do Not Track / Global Privacy Control 이 켜져 있으면 아무것도 보내지 않는다(거부 우선).
 * - 커맨드 센터·관리자 화면은 세지 않는다. 대표님이 자기 통계를 부풀리지 않게 하기 위해서다.
 */

const ENDPOINT = "/api/track";
const STORAGE_KEY = "bz_traffic_visitor";
const EXCLUDED_PREFIXES = ["/admin", "/admin-preview", "/command-center", "/center-preview", "/api"] as const;

let memoryVisitorId: string | null = null;
let lastPath: string | null = null;
let lastSentAt = 0;

export function shouldTrackPath(pathname: string): boolean {
  if (!pathname || !pathname.startsWith("/")) return false;
  return !EXCLUDED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`) || pathname.startsWith(`${prefix}?`));
}

function privacyOptOut(): boolean {
  if (typeof navigator === "undefined") return true;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === "1" || nav.globalPrivacyControl === true) return true;
  if (typeof window !== "undefined" && (window as Window & { doNotTrack?: string }).doNotTrack === "1") return true;
  return false;
}

function randomId(): string | null {
  const cryptoApi = typeof window === "undefined" ? undefined : window.crypto;
  if (!cryptoApi) return null;
  if (typeof cryptoApi.randomUUID === "function") return cryptoApi.randomUUID().replace(/-/g, "");
  if (typeof cryptoApi.getRandomValues === "function") {
    const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
    return Array.from(bytes)
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }
  return null;
}

function visitorId(): string | null {
  if (memoryVisitorId) return memoryVisitorId;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && /^[A-Za-z0-9_-]{8,64}$/.test(saved)) {
      memoryVisitorId = saved;
      return memoryVisitorId;
    }
  } catch {
    // 저장소를 못 쓰는 브라우저(사생활 보호 모드 등)는 세션 메모리로만 센다.
  }
  const created = randomId();
  if (!created) return null;
  memoryVisitorId = created;
  try {
    window.localStorage.setItem(STORAGE_KEY, created);
  } catch {
    // 저장 실패는 무시한다.
  }
  return created;
}

/** 화면 이동 1회를 기록한다. 실패해도 화면에는 아무 영향이 없다. */
export function trackPageview(pathname: string): void {
  if (typeof window === "undefined") return;
  if (privacyOptOut()) return;
  const visibility = document.visibilityState as string;
  if (visibility === "prerender") return;
  if (!shouldTrackPath(pathname)) return;

  const now = Date.now();
  // 같은 화면이 아주 짧은 간격으로 다시 불릴 때(개발 모드 StrictMode 등)는 한 번만 센다.
  if (pathname === lastPath && now - lastSentAt < 1_000) return;
  lastPath = pathname;
  lastSentAt = now;

  const visitor = visitorId();
  if (!visitor) return;

  const body = JSON.stringify({ site: window.location.hostname, path: pathname, visitor });

  try {
    void fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
      credentials: "omit",
      cache: "no-store",
      mode: "cors",
    }).catch(() => undefined);
  } catch {
    // 네트워크 오류는 조용히 넘긴다.
  }
}
