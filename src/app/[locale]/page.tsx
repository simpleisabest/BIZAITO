import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { normalizeLocale, supportedLocales } from "@/lib/i18n/config";
import Home from "@/app/page";

export function generateStaticParams() { return supportedLocales.map((locale) => ({ locale })); }
// 2026-12-22: 로케일 홈 8개(/ko /en /ja /zh-CN /es /de /fr /vi)는 아직 번역 전으로 한국어 홈(/)과 같은 본문이다.
// self-canonical + 색인 허용을 유지하면 GSC '중복 페이지, 다른 표준 선택'이 반복되므로, 정본(/)을 canonical로 밝히고 색인만 막는다.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const locale = normalizeLocale((await params).locale); return locale ? { title: `BIZAITO · ${locale}`, alternates: { canonical: "/" }, robots: { index: false, follow: true }, openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }],  locale } } : { robots: { index: false, follow: false } }; }

export default async function LocalizedHome({ params }: { params: Promise<{ locale: string }> }) { const locale = normalizeLocale((await params).locale); if (!locale) notFound(); return <div lang={locale}><Home /></div>; }
