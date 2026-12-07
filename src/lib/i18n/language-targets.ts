/**
 * 30개 언어 공통 엔진(`packages/global-i18n-70`)과 BIZAITO 라우트 사이의 순수 규칙.
 *
 * 원칙
 * - 기존 한국어 기본 라우트(`/store`, `/cloudtem`, `/news`, `/sponsor` …)는 그대로 둔다.
 *   번역 페이지가 실제로 있는 경로는 홈(`/{locale}`)과 뉴스(`/{locale}/news…`)뿐이다.
 * - 그래서 언어를 고를 때 번역 페이지가 없는 화면이면 그 언어의 홈으로 보낸다.
 *   존재하지 않는 `/{locale}/store` 같은 주소를 만들어 404를 내지 않는다.
 * - 30개 언어 중 번역이 준비된 8개만 실제 페이지로 이동하고, 나머지는 선택을 기억한 뒤
 *   "번역 준비 중" 안내와 English 대체 경로를 보여 준다(거짓 번역을 보여 주지 않는다).
 *
 * 이 파일은 React·Next에 의존하지 않는다. `scripts/test-universal-i18n.mjs`가 그대로 검증한다.
 */
import { normalizeLocale, supportedLocales } from "./config.ts";

/** 실제 번역 페이지가 있는 언어(기존 `supportedLocales` 8개). */
export const publishedLanguageCodes = supportedLocales;

/** 사용자가 고른 언어를 기억하는 키. 공통 엔진 기본 키 대신 BIZAITO 전용 키를 쓴다. */
export const LANGUAGE_PREFERENCE_KEY = "bizaito.language";

/** 번역 페이지가 존재하는 경로. 여기 없으면 언어 홈으로 보낸다. */
const localizedRoutePatterns: readonly RegExp[] = [/^\/news$/, /^\/news\/[^/]+$/, /^\/news\/write$/];

export function isPublishedLanguage(code: string | null | undefined): boolean {
  return typeof code === "string" && (supportedLocales as readonly string[]).includes(code);
}

/** 현재 주소의 로케일 접두사. 없으면 기본 로케일(`ko`). */
export function localeFromPath(pathname: string): string {
  const first = pathname.split("/")[1] ?? "";
  return normalizeLocale(first) ?? "ko";
}

/** 로케일 접두사를 뗀 경로. `/en/news/x` → `/news/x`, `/ko` → `/`. */
export function pathWithoutLocale(pathname: string): string {
  const parts = pathname.split("/");
  if (!normalizeLocale(parts[1] ?? "")) return pathname === "" ? "/" : pathname;
  const rest = parts.slice(2).join("/").replace(/\/+$/, "");
  return rest === "" ? "/" : `/${rest}`;
}

/** 이 경로에 번역 페이지가 있는지. */
export function hasLocalizedPage(pathname: string): boolean {
  const rest = pathWithoutLocale(pathname);
  if (rest === "/") return true;
  return localizedRoutePatterns.some((pattern) => pattern.test(rest));
}

/**
 * 언어를 골랐을 때 이동할 주소.
 * 번역 페이지가 없는 화면이면 `/{code}`(그 언어의 홈)로 보내 404를 만들지 않는다.
 */
export function languageTarget(pathname: string, code: string): string {
  const rest = pathWithoutLocale(pathname);
  const suffix = rest === "/" || !hasLocalizedPage(rest) ? "" : rest;
  return `/${code}${suffix}`;
}

/** 브라우저에 저장된 언어 선택을 읽는다(형식이 깨졌으면 null). */
export function readStoredLanguage(storage: Pick<Storage, "getItem"> | null | undefined): string | null {
  try {
    const value = storage?.getItem(LANGUAGE_PREFERENCE_KEY)?.trim() ?? "";
    return value.length > 0 && value.length <= 16 ? value : null;
  } catch {
    return null;
  }
}

/** 언어 선택을 저장한다(저장 실패는 무시 — 주소가 항상 우선이다). */
export function storeLanguage(storage: Pick<Storage, "setItem"> | null | undefined, code: string): void {
  try {
    storage?.setItem(LANGUAGE_PREFERENCE_KEY, code);
  } catch {
    /* 저장 실패는 무시한다. */
  }
}
