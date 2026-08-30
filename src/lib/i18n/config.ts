export const supportedLocales = ["ko", "en", "ja", "zh-CN", "es", "de", "fr", "vi"] as const;
export type Locale = (typeof supportedLocales)[number];
export const defaultLocale: Locale = "ko";
export const fallbackLocale: Locale = "en";
export const localeTiers = { TIER_1: ["ko", "en"], TIER_2: ["ja", "zh-CN"], TIER_3: ["es", "de", "fr", "vi"] } as const;

export function normalizeLocale(value: string | null | undefined): Locale | null {
  if (!value) return null;
  const normalized = value.trim().replace("_", "-");
  if (normalized.toLowerCase() === "zh-cn") return "zh-CN";
  return (supportedLocales as readonly string[]).includes(normalized) ? normalized as Locale : null;
}

export function localePath(locale: Locale, pathname: string) { return `/${locale}${pathname.startsWith("/") ? pathname : `/${pathname}`}`; }
export function localeLanguageTag(locale: Locale) { return locale; }

export const approvedNewsTranslations: Readonly<Record<string, readonly Locale[]>> = { "physical-ai-foundation": ["ko", "en"] };
export function availableTranslationLocales(slug: string) { return approvedNewsTranslations[slug] ?? []; }
