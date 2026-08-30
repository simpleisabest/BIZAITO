import type { Locale } from "./config.ts";

export const translationStatuses = ["NOT_STARTED", "DRAFT", "MACHINE_TRANSLATED", "REVIEW_REQUIRED", "REVIEWED", "APPROVED", "PUBLISHED", "OUTDATED", "REJECTED"] as const;
export type TranslationStatus = (typeof translationStatuses)[number];
export type TranslationContract = Readonly<{ contentId: string; translationGroupId: string; originalContentId: string; originalLocale: Locale; locale: Locale; translationStatus: TranslationStatus; translationMethod: "HUMAN" | "MACHINE_ASSISTED" | "NONE"; translatorReference: string | null; reviewerReference: string | null; sourceVersion: number; translationVersion: number; translatedAt: string | null; reviewedAt: string | null; publishedAt: string | null }>;
export type LocalizedAnswerBlock = Readonly<{ locale: Locale; question: string; shortAnswer: string; definition?: string; steps?: readonly string[]; faq?: readonly { question: string; answer: string }[] }>;
export type ReporterTranslationAttribution = Readonly<{ originalReporterId: string; translatorReference: string | null; translationReviewer: string | null; originalLocale: Locale; translationLocale: Locale; sourceVersion: number }>;

export function translationState(currentSourceVersion: number, translation: TranslationContract) { return currentSourceVersion > translation.sourceVersion ? "OUTDATED" as const : translation.translationStatus; }
export function canPublishTranslation(currentSourceVersion: number, translation: TranslationContract) { return translation.translationStatus === "APPROVED" && translation.publishedAt !== null && currentSourceVersion === translation.sourceVersion; }
export function translationHreflang(slug: string, siteUrl: string, locales: readonly Locale[]) { return locales.map((locale) => ({ locale, url: `${siteUrl}/${locale}/news/${slug}` })); }
