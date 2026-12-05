/**
 * 코스트 제로 정적 사전 엔진
 *
 * - 런타임 번역 API 호출 없음. 빌드 타임에 번들된 JSON/TS 사전만 쓴다.
 * - 로케일 사전에 키가 없거나 빈 문자열이면 fallback(기본 en) 값으로 안전하게 내려간다.
 * - 그마저 없으면 키 문자열을 그대로 노출하고 누락 이벤트를 남긴다(화면이 깨지지 않는다).
 * - 누락 키 검출기(findMissingKeys / auditCatalogs / assertComplete)로 CI에서 번역 공백을 막는다.
 */

import { DEFAULT_LOCALE, directionOf, type Direction } from "./locales";

export type Messages = Record<string, string>;
export type MessageInput = { readonly [key: string]: string | MessageInput };

const hasOwn = (object: object, key: string) => Object.prototype.hasOwnProperty.call(object, key);

/** 중첩 사전을 `nav.tools` 형태의 평면 키로 정규화한다. */
export function flattenMessages(input: MessageInput, prefix = ""): Messages {
  const output: Messages = {};
  for (const [key, value] of Object.entries(input)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") {
      output[path] = value;
    } else if (value && typeof value === "object") {
      Object.assign(output, flattenMessages(value, path));
    }
  }
  return output;
}

export interface MissingKeyEvent {
  readonly key: string;
  readonly locale: string;
  readonly fallbackLocale: string;
  readonly reason: "missing" | "empty";
}

export interface CreateI18nOptions {
  /** 현재 화면 로케일 */
  readonly locale: string;
  /** 현재 로케일 사전(평면 또는 중첩) */
  readonly messages?: MessageInput;
  /** 폴백 사전(기본: 영어) */
  readonly fallbackMessages?: MessageInput;
  /** 폴백 로케일 코드(기본: en) */
  readonly fallbackLocale?: string;
  /** 누락이 발생할 때 호출된다. 로그·모니터링 연결용. */
  readonly onMissing?: (event: MissingKeyEvent) => void;
  /** true면 누락 즉시 TranslationGapError를 던진다. 개발·테스트용. */
  readonly strict?: boolean;
}

export interface I18n {
  readonly locale: string;
  readonly dir: Direction;
  readonly fallbackLocale: string;
  /** 현재 로케일 사전에 실제 번역이 있는 키 수 */
  readonly translatedKeys: number;
  /** 키를 번역한다. 현재 로케일 → 폴백 → 키 순서. `{name}` 치환 지원. */
  t(key: string, vars?: Record<string, string | number | boolean | null | undefined>): string;
  /** 현재 로케일에 번역이 있는지(폴백 제외) */
  has(key: string): boolean;
  /** 현재 번역된 키 목록 */
  keys(): string[];
  /** 폴백 사전 대비 누락 키 + 실행 중 누락이 확인된 키 */
  missingKeys(): string[];
  /** 폴백 사전 대비 번역률 0~1 (폴백 사전이 없으면 1) */
  coverage(): number;
}

const EMPTY: Messages = Object.freeze({});

export function createI18n(options: CreateI18nOptions): I18n {
  const locale = options.locale;
  const fallbackLocale = options.fallbackLocale ?? DEFAULT_LOCALE;
  const messages = options.messages ? flattenMessages(options.messages) : EMPTY;
  const fallback = options.fallbackMessages ? flattenMessages(options.fallbackMessages) : EMPTY;
  const fallbackKeys = Object.keys(fallback);
  const runtimeMissing = new Set<string>();

  const resolve = (key: string): { value: string; usedFallback: boolean; reason?: MissingKeyEvent["reason"] } | null => {
    const own = messages[key];
    if (typeof own === "string" && own.length > 0) return { value: own, usedFallback: false };
    const reason = hasOwn(messages, key) ? "empty" : "missing";
    const inherited = fallback[key];
    if (typeof inherited === "string" && inherited.length > 0) return { value: inherited, usedFallback: true, reason };
    return null;
  };

  const translate = (
    template: string,
    vars?: Record<string, string | number | boolean | null | undefined>,
  ) => {
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) => {
      const value = vars[name];
      return value === undefined || value === null ? match : String(value);
    });
  };

  const t: I18n["t"] = (key, vars) => {
    const found = resolve(key);
    if (found) {
      if (found.usedFallback) {
        runtimeMissing.add(key);
        options.onMissing?.({ key, locale, fallbackLocale, reason: found.reason ?? "missing" });
        if (options.strict) {
          throw new TranslationGapError(locale, key);
        }
      }
      return translate(found.value, vars);
    }

    runtimeMissing.add(key);
    options.onMissing?.({ key, locale, fallbackLocale, reason: "missing" });
    if (options.strict) {
      throw new TranslationGapError(locale, key);
    }
    return key;
  };

  return {
    locale,
    dir: directionOf(locale),
    fallbackLocale,
    translatedKeys: Object.values(messages).filter((value) => typeof value === "string" && value.length > 0).length,
    t,
    has: (key) => {
      const value = messages[key];
      return typeof value === "string" && value.length > 0;
    },
    keys: () => Object.keys(messages),
    missingKeys: () => {
      const gaps = findMissingKeys(fallback, messages);
      return [...new Set([...gaps, ...runtimeMissing])].sort();
    },
    coverage: () => {
      if (fallbackKeys.length === 0) return 1;
      const translated = fallbackKeys.filter((key) => {
        const value = messages[key];
        return typeof value === "string" && value.length > 0;
      }).length;
      return translated / fallbackKeys.length;
    },
  };
}

/** 기준(영어) 사전에는 있는데 대상 사전에 없거나 빈 키. */
export function findMissingKeys(base: Messages, target: Messages): string[] {
  return Object.keys(base)
    .filter((key) => typeof base[key] === "string" && base[key]!.length > 0)
    .filter((key) => typeof target[key] !== "string" || target[key]!.length === 0)
    .sort();
}

/** 기준 사전에 없는 대상 사전 키(오타·구 키 감지). */
export function findExtraKeys(base: Messages, target: Messages): string[] {
  return Object.keys(target)
    .filter((key) => !hasOwn(base, key))
    .sort();
}

export interface CatalogAudit {
  readonly locale: string;
  readonly total: number;
  readonly translated: number;
  /** 0~1 */
  readonly coverage: number;
  readonly missing: string[];
  readonly extra: string[];
  readonly empty: string[];
}

/** 여러 로케일 사전의 번역률을 한 번에 계산한다. 결과는 로케일 코드순. */
export function auditCatalogs(base: MessageInput, catalogs: Record<string, MessageInput>): CatalogAudit[] {
  const baseFlat = flattenMessages(base);
  const baseKeys = Object.keys(baseFlat).filter((key) => typeof baseFlat[key] === "string" && baseFlat[key]!.length > 0);
  return Object.keys(catalogs)
    .sort()
    .map((locale) => {
      const flat = flattenMessages(catalogs[locale] ?? {});
      const missing: string[] = [];
      const empty: string[] = [];
      let translated = 0;
      for (const key of baseKeys) {
        const value = flat[key];
        if (typeof value !== "string") missing.push(key);
        else if (value.length === 0) empty.push(key);
        else translated += 1;
      }
      return {
        locale,
        total: baseKeys.length,
        translated,
        coverage: baseKeys.length === 0 ? 1 : translated / baseKeys.length,
        missing: missing.sort(),
        extra: findExtraKeys(baseFlat, flat),
        empty: empty.sort(),
      };
    });
}

export class TranslationGapError extends Error {
  readonly locale: string;
  readonly keys: readonly string[];

  constructor(locale: string, keys: string | readonly string[] = [], message?: string) {
    const list = typeof keys === "string" ? [keys] : [...keys];
    super(message ?? `Missing translation for ${locale}: ${list.length ? list.slice(0, 10).join(", ") : "(unknown key)"}`);
    this.name = "TranslationGapError";
    this.locale = locale;
    this.keys = list;
  }
}

export interface AssertCompleteOptions {
  /** 0~1, 기본 1 (전체 번역) */
  readonly minCoverage?: number;
  /** true면 기준 사전에 없는 키도 실패로 본다. 기본 true(오타 방지). */
  readonly forbidExtra?: boolean;
  /** 허용할 로케일(점진 번역 중인 사전) */
  readonly ignore?: readonly string[];
}

/** CI 게이트: 번역이 비어 있으면 TranslationGapError를 던진다. */
export function assertComplete(audits: readonly CatalogAudit[], options: AssertCompleteOptions = {}): void {
  const { minCoverage = 1, forbidExtra = true, ignore = [] } = options;
  const ignored = new Set(ignore);
  const failures: string[] = [];
  for (const audit of audits) {
    if (ignored.has(audit.locale)) continue;
    if (audit.coverage < minCoverage) {
      failures.push(`${audit.locale} (${Math.round(audit.coverage * 100)}% < ${Math.round(minCoverage * 100)}%): ${audit.missing.slice(0, 5).join(", ")}`);
    }
    if (forbidExtra && audit.extra.length > 0) {
      failures.push(`${audit.locale} extra keys: ${audit.extra.slice(0, 5).join(", ")}`);
    }
  }
  if (failures.length > 0) {
    throw new TranslationGapError("catalog", failures, `Translation gaps: ${failures.join("; ")}`);
  }
}
