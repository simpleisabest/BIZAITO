import { notFound } from "next/navigation";
import { ReporterAiWritingEditor } from "@/components/news/reporter-ai-writing-editor";
import { CleanReporterPanel } from "@/components/news/clean-reporter-panel";
import { normalizeLocale } from "@/lib/i18n/config";
import { requireApprovedReporter } from "@/lib/news/reporter-write-access";

export default async function ReporterNewsWritePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params; const locale = normalizeLocale(rawLocale); if (!locale) notFound();
  await requireApprovedReporter(locale);
  return <main className="mx-auto w-full max-w-6xl space-y-4 px-3 py-8 sm:px-6"><ReporterAiWritingEditor locale={locale} /><CleanReporterPanel /></main>;
}
