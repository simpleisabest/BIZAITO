import type { IndexCountry } from "./countries.ts";
import { indexWorldLocaleRegistry, type IndexWorldLocale } from "./locales.ts";
import { canonicalIndexUrl, indexCountryPath } from "./routing.ts";

export type IndexPageKind = "COUNTRY" | "REGION" | "INDICATOR" | "COMPARISON" | "RANKING" | "DATASET";
export type IndexabilityInput = Readonly<{ hasVerifiedData: boolean; hasIndependentValue: boolean; hasSource: boolean; qualityBlocked: boolean }>;
export type InternalLinkContract = Readonly<{ href: string; label: string; relationship: "PARENT" | "CHILD" | "RELATED_INDICATOR" | "RELATED_REGION" | "COMPARISON" | "METHODOLOGY" }>;

export function shouldIndexPage(input: IndexabilityInput) { return input.hasVerifiedData && input.hasIndependentValue && input.hasSource && !input.qualityBlocked; }

export function buildIndexAlternates(country: IndexCountry, pathnameForLocale: (locale: IndexWorldLocale) => string) {
  const languages = Object.fromEntries(country.supportedLocales.map((locale) => [indexWorldLocaleRegistry[locale].languageTag, canonicalIndexUrl(pathnameForLocale(locale))]));
  return { languages: { ...languages, "x-default": canonicalIndexUrl(pathnameForLocale(country.defaultLocale)) } } as const;
}

export function buildCountryMetadata(input: Readonly<{ country: IndexCountry; locale: IndexWorldLocale; title: string; description: string }>) {
  const path = indexCountryPath(input.locale, input.country.slug);
  const canonical = canonicalIndexUrl(path);
  return { title: input.title, description: input.description, alternates: { canonical, ...buildIndexAlternates(input.country, (locale) => indexCountryPath(locale, input.country.slug)) }, robots: { index: input.country.status === "ACTIVE", follow: true }, openGraph: { title: input.title, description: input.description, siteName: "INDEX WORLD", url: canonical, locale: indexWorldLocaleRegistry[input.locale].languageTag } } as const;
}

export function datasetJsonLd(input: Readonly<{ name: string; description: string; url: string; creator: string; licenseUrl?: string; temporalCoverage?: string; spatialCoverage: string }>) {
  return { "@context": "https://schema.org", "@type": "Dataset", name: input.name, description: input.description, url: input.url, creator: { "@type": "Organization", name: input.creator }, license: input.licenseUrl, temporalCoverage: input.temporalCoverage, spatialCoverage: input.spatialCoverage };
}

export function placeJsonLd(input: Readonly<{ name: string; url: string; countryCode: string }>) { return { "@context": "https://schema.org", "@type": "Place", name: input.name, url: input.url, address: { "@type": "PostalAddress", addressCountry: input.countryCode } }; }
export function breadcrumbJsonLd(items: readonly { name: string; url: string }[]) { return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: item.url })) }; }
export function buildIndexSitemapEntry(input: Readonly<{ path: string; lastModified: string; indexable: boolean }>) { return input.indexable ? { url: canonicalIndexUrl(input.path), lastModified: input.lastModified } : null; }
export function serializeJsonLd(value: unknown) { return JSON.stringify(value).replaceAll("<", "\\u003c"); }
