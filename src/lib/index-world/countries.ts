import type { IndexWorldLocale } from "./locales.ts";
export type CountryStatus = "ACTIVE" | "PLANNED";
export type IndexCountry = Readonly<{ id: string; slug: string; isoAlpha2: string; status: CountryStatus; defaultLocale: IndexWorldLocale; supportedLocales: readonly IndexWorldLocale[]; names: Readonly<Partial<Record<IndexWorldLocale, string>>> }>;

export const indexCountryRegistry = [
  { id: "KOREA", slug: "korea", isoAlpha2: "KR", status: "ACTIVE", defaultLocale: "ko", supportedLocales: ["en", "ko", "ja", "es", "pt", "de", "fr", "zh-CN", "zh-TW", "hi", "id", "it", "vi"], names: { en: "Korea", ko: "대한민국", ja: "韓国" } },
  { id: "JAPAN", slug: "japan", isoAlpha2: "JP", status: "PLANNED", defaultLocale: "ja", supportedLocales: ["ja", "en"], names: { en: "Japan", ja: "日本" } },
  { id: "AMERICA", slug: "america", isoAlpha2: "US", status: "PLANNED", defaultLocale: "en", supportedLocales: ["en"], names: { en: "America" } },
] as const satisfies readonly IndexCountry[];

export type IndexCountrySlug = (typeof indexCountryRegistry)[number]["slug"];
export function findIndexCountry(slug: string) { return indexCountryRegistry.find((country) => country.slug === slug) ?? null; }
export function localizedCountryName(country: IndexCountry, locale: IndexWorldLocale) { return country.names[locale] ?? country.names[country.defaultLocale] ?? country.names.en ?? country.slug; }
