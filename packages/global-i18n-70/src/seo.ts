/**
 * SEO / GEO / AEO 메타 헬퍼
 *
 * Next.js `Metadata.alternates.languages`(hreflang 30개 + x-default)와 canonical을
 * 한 번에 만든다. Next에 의존하지 않으므로 다른 프레임워크에서도 같은 객체를 쓸 수 있다.
 *
 *   export const metadata: Metadata = { alternates: buildAlternates({ baseUrl, pathname: "/tools" }) };
 */

import { DEFAULT_LOCALE, LOCALES, getLocale } from "./locales";

export interface AlternateUrls {
  /** 기본 로케일(기본 en) URL */
  readonly canonical: string;
  /** hreflang → 절대 URL. 30개 언어 + x-default */
  readonly languages: Record<string, string>;
}

export interface LocalizedUrlOptions {
  readonly baseUrl: string;
  readonly pathname?: string;
  readonly locale: string;
  /** 로케일별 경로 규칙. 기본값: `/{locale}{pathname}` */
  readonly localizedPath?: (locale: string, pathname: string) => string;
  /** true면 로케일 경로 끝에 `/`를 붙인다. 기본 false */
  readonly trailingSlash?: boolean;
}

export interface AlternatesOptions extends Omit<LocalizedUrlOptions, "locale"> {
  /** 대상 로케일. 기본: 표준 30개 전체 */
  readonly locales?: readonly string[];
  /** canonical 기준 로케일. 기본: en */
  readonly defaultLocale?: string;
  /** hreflang 값 재정의(예: zh-CN → zh-Hans) */
  readonly hreflangMap?: Readonly<Record<string, string>>;
  /** x-default 경로 재정의. 기본: 기본 로케일과 같은 경로 */
  readonly xDefaultPath?: string;
}

const ABSOLUTE_HTTP = /^https?:\/\/[^/]/i;

function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim();
  if (!ABSOLUTE_HTTP.test(trimmed)) {
    throw new TypeError(`baseUrl must be an absolute http(s) URL: ${baseUrl}`);
  }
  return trimmed.replace(/\/+$/, "");
}

function splitSuffix(pathname: string): { path: string; suffix: string } {
  const index = pathname.search(/[?#]/);
  if (index === -1) return { path: pathname, suffix: "" };
  return { path: pathname.slice(0, index), suffix: pathname.slice(index) };
}

function normalizePathname(pathname: string): { path: string; suffix: string } {
  const { path, suffix } = splitSuffix(pathname.trim() || "/");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return { path: normalized === "" ? "/" : normalized, suffix };
}

function joinPath(path: string, trailingSlash: boolean): string {
  if (path === "/") return "/";
  const base = path.replace(/\/+$/, "");
  return trailingSlash ? `${base}/` : base;
}

/** 한 로케일의 절대 URL. */
export function localizedUrl(options: LocalizedUrlOptions): string {
  const baseUrl = normalizeBaseUrl(options.baseUrl);
  const { path, suffix } = normalizePathname(options.pathname ?? "/");
  const localized = options.localizedPath
    ? options.localizedPath(options.locale, path)
    : `/${options.locale}${path === "/" ? "" : path}`;
  if (!localized.startsWith("/")) {
    throw new TypeError(`localizedPath must return a path starting with "/": ${localized}`);
  }
  return `${baseUrl}${joinPath(localized, options.trailingSlash ?? false)}${suffix}`;
}

/**
 * 30개 언어 hreflang + x-default + canonical.
 * 지원하지 않는 로케일이 섞이면 잘못된 hreflang을 내보내지 않도록 즉시 실패한다.
 */
export function buildAlternates(options: AlternatesOptions): AlternateUrls {
  const defaultLocale = options.defaultLocale ?? DEFAULT_LOCALE;
  const locales = options.locales ?? LOCALES.map((locale) => locale.code);

  if (!getLocale(defaultLocale)) {
    throw new RangeError(`Unsupported defaultLocale: ${defaultLocale}`);
  }
  const unknown = locales.filter((code) => !getLocale(code));
  if (unknown.length > 0) {
    throw new RangeError(`Unsupported locales: ${unknown.join(", ")}`);
  }
  if (new Set(locales).size !== locales.length) {
    throw new RangeError("Duplicate locales in alternates");
  }

  const makeUrl = (locale: string, pathname?: string) =>
    localizedUrl({
      baseUrl: options.baseUrl,
      pathname: pathname ?? options.pathname,
      locale,
      localizedPath: options.localizedPath,
      trailingSlash: options.trailingSlash,
    });

  const languages: Record<string, string> = {};
  for (const code of locales) {
    const hreflang = options.hreflangMap?.[code] ?? getLocale(code)!.hreflang;
    if (hreflang === "x-default" || languages[hreflang]) {
      throw new RangeError(`Duplicate or reserved hreflang: ${hreflang}`);
    }
    languages[hreflang] = makeUrl(code);
  }

  const canonical = makeUrl(defaultLocale);
  languages["x-default"] = options.xDefaultPath ? makeUrl(defaultLocale, options.xDefaultPath) : canonical;

  return { canonical, languages };
}

export interface HreflangLink {
  readonly rel: "alternate";
  readonly hreflang: string;
  readonly href: string;
}

/** Next.js 밖(정적 HTML·다른 프레임워크)에서 <link rel="alternate">를 직접 렌더할 때. */
export function buildHreflangLinks(options: AlternatesOptions): HreflangLink[] {
  const { languages } = buildAlternates(options);
  return Object.entries(languages).map(([hreflang, href]) => ({ rel: "alternate", hreflang, href }));
}
