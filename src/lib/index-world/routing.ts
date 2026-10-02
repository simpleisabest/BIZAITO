import { findIndexCountry } from "./countries.ts";
import { isIndexWorldLocale, type IndexWorldLocale } from "./locales.ts";
export const INDEX_WORLD_ORIGIN = "https://index.bizaito.com";
export function indexCountryPath(locale: IndexWorldLocale, countrySlug: string) { return `/${locale}/${countrySlug}/` as const; }
export function parseIndexWorldRoute(locale: string, countrySlug: string) { const country = findIndexCountry(countrySlug); return isIndexWorldLocale(locale) && country ? { locale, country } as const : null; }
export function canonicalIndexUrl(pathname: string, origin = INDEX_WORLD_ORIGIN) { const cleanPath = `/${pathname.split("?")[0].split("#")[0].split("/").filter(Boolean).join("/")}/`; return `${origin}${cleanPath}`; }
