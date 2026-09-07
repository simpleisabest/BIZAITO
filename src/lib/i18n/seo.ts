import type { Locale } from "./config.ts";
import { localeLanguageTag } from "./config.ts";
import { SITE_URL_FALLBACK } from "@/config/seo-indexability";

export function localizedMetadata(input: Readonly<{ locale: Locale; title: string; description: string; canonicalPath: string; siteUrl?: string }>) {
  const siteUrl = input.siteUrl ?? SITE_URL_FALLBACK;
  return { title: input.title, description: input.description, alternates: { canonical: `${siteUrl}${input.canonicalPath}`, languages: { [localeLanguageTag(input.locale)]: `${siteUrl}${input.canonicalPath}` } }, openGraph: { locale: input.locale, title: input.title, description: input.description, url: `${siteUrl}${input.canonicalPath}` } } as const;
}

export function localizedArticleSchema(input: Readonly<{ locale: Locale; headline: string; description: string; canonicalUrl: string; author: string; originalLanguage: Locale; translationStatus: string }>) { return { "@context": "https://schema.org", "@type": "NewsArticle", inLanguage: input.locale, headline: input.headline, description: input.description, author: { "@type": "Person", name: input.author }, mainEntityOfPage: input.canonicalUrl, isBasedOn: input.originalLanguage === input.locale ? undefined : { "@type": "NewsArticle", inLanguage: input.originalLanguage }, translationOfWork: input.translationStatus === "PUBLISHED" ? input.canonicalUrl : undefined }; }
