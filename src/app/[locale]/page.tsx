import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { normalizeLocale, supportedLocales } from "@/lib/i18n/config";
import Home from "@/app/page";

export function generateStaticParams() { return supportedLocales.map((locale) => ({ locale })); }
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const locale = normalizeLocale((await params).locale); return locale ? { title: `BIZAITO · ${locale}`, alternates: { canonical: `/${locale}` }, openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }],  locale } } : { robots: { index: false, follow: false } }; }

export default async function LocalizedHome({ params }: { params: Promise<{ locale: string }> }) { const locale = normalizeLocale((await params).locale); if (!locale) notFound(); return <div lang={locale}><Home /></div>; }
