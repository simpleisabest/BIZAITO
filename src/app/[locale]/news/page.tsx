import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentHubEntry } from "@/components/news/blog-hub";
import { NewsPortal } from "@/components/news/news-portal";
import { normalizeLocale } from "@/lib/i18n/config";
import { getReporterWriteAccess } from "@/lib/news/reporter-write-access";

export const metadata: Metadata = { title: "BIZAITO NEWS", description: "AI와 비즈니스의 최신 뉴스와 인사이트", robots: { index: false, follow: false } };

export default async function LocalizedNewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  if (!locale) notFound();
  const { allowed } = await getReporterWriteAccess();
  return <div className="phase3-news"><ContentHubEntry locale={locale} /><NewsPortal canWrite={allowed} /></div>;
}
