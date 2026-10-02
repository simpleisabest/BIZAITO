export const indexWorldLocales = ["en", "ko", "ja", "es", "pt", "de", "fr", "zh-CN", "zh-TW", "hi", "id", "it", "vi"] as const;
export type IndexWorldLocale = (typeof indexWorldLocales)[number];
export const defaultIndexWorldLocale: IndexWorldLocale = "en";

export const indexWorldLocaleRegistry = {
  en: { label: "English", languageTag: "en" }, ko: { label: "한국어", languageTag: "ko" }, ja: { label: "日本語", languageTag: "ja" },
  es: { label: "Español", languageTag: "es" }, pt: { label: "Português", languageTag: "pt" }, de: { label: "Deutsch", languageTag: "de" },
  fr: { label: "Français", languageTag: "fr" }, "zh-CN": { label: "简体中文", languageTag: "zh-Hans" }, "zh-TW": { label: "繁體中文", languageTag: "zh-Hant" },
  hi: { label: "हिन्दी", languageTag: "hi" }, id: { label: "Bahasa Indonesia", languageTag: "id" }, it: { label: "Italiano", languageTag: "it" }, vi: { label: "Tiếng Việt", languageTag: "vi" },
} as const satisfies Record<IndexWorldLocale, { label: string; languageTag: string }>;

export function isIndexWorldLocale(value: string): value is IndexWorldLocale { return (indexWorldLocales as readonly string[]).includes(value); }
export function formatIndexNumber(value: number, locale: IndexWorldLocale, options?: Intl.NumberFormatOptions) { return new Intl.NumberFormat(indexWorldLocaleRegistry[locale].languageTag, options).format(value); }
export function formatIndexDate(value: Date | string, locale: IndexWorldLocale, options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) { return new Intl.DateTimeFormat(indexWorldLocaleRegistry[locale].languageTag, options).format(new Date(value)); }
export function formatIndexUnit(value: number, unit: string, locale: IndexWorldLocale) { return new Intl.NumberFormat(indexWorldLocaleRegistry[locale].languageTag, { style: "unit", unit, unitDisplay: "short" }).format(value); }
