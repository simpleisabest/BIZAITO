import { notFound } from "next/navigation";
import { ReporterWorkflowForm } from "@/components/news/reporter-workflow-form";
import { normalizeLocale } from "@/lib/i18n/config";
import { requireApprovedReporter } from "@/lib/news/reporter-write-access";
import { createClient } from "@/lib/supabase/server";

export default async function ReporterNewsWritePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params; const locale = normalizeLocale(rawLocale); if (!locale) notFound();
  await requireApprovedReporter(locale);
  const supabase = await createClient();
  const { data } = await supabase.from("news_articles")
    .select("id,article_version,headline,summary,body,category,tags,original_locale,disclosure_type,workflow_status")
    .eq("workflow_status", "REPORTER_DRAFT")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return <ReporterWorkflowForm locale={locale} latestDraft={data}/>
}
