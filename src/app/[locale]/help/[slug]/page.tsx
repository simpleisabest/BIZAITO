import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HelpArticleTracker } from "@/components/help/help-article-tracker";
import { HelpAssistantButton } from "@/components/help/help-assistant-button";
import { HelpFeedback } from "@/components/help/help-feedback";
import { findHelpArticle } from "@/lib/help/catalog";
import { normalizeLocale } from "@/lib/i18n/config";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const {locale:rawLocale,slug}=await params;
  const locale=normalizeLocale(rawLocale);
  const article = findHelpArticle(slug);
  return article&&locale==="ko" ? { title: article.title, description: article.summary, alternates:{canonical:`/ko/help/${article.slug}`} } : { robots: { index: false, follow: false } };
}

export default async function HelpArticlePage({ params, searchParams }: { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<{ from?: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale = normalizeLocale(rawLocale);
  const article = findHelpArticle(slug);
  if (!locale || !article) notFound();
  const from = (await searchParams).from;
  const safeReturn = from?.startsWith("/") && !from.startsWith("//") && !from.includes("\\") ? from : `/${locale}/help`;
  const sections = [["1. 무엇인가요?", article.sections.what], ["2. 언제 사용하나요?", article.sections.when]] as const;

  return <main className="phase4-support mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
    <HelpArticleTracker slug={slug} category={article.category} />
    <nav aria-label="도움말 Breadcrumb" className="text-sm font-bold text-slate-500"><Link href={`/${locale}/help`} className="inline-flex min-h-11 items-center px-1 hover:text-blue-700">도움말</Link><span className="px-2">/</span><span>{article.category}</span></nav>
    <article className="mt-6">
      <p className="text-xs font-black tracking-[.16em] text-violet-700">{article.helpId} · {article.category}</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{article.title}</h1>
      <p className="mt-4 text-base leading-7 text-slate-600">{article.summary}</p>
      <div className="mt-8 space-y-5">
        {sections.map(([title, body]) => <section key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-black">{title}</h2><p className="mt-3 text-sm leading-7 text-slate-600">{body}</p></section>)}
        <section className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5"><h2 className="text-lg font-black">3. 어떻게 사용하나요?</h2><ol className="mt-4 space-y-3">{article.sections.how.map((step, index) => <li key={step} className="flex gap-3 text-sm leading-6"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-blue-700 text-xs font-black text-white">{index + 1}</span>{step}</li>)}</ol></section>
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5"><h2 className="text-lg font-black">4. 주의할 점</h2><p className="mt-3 text-sm leading-7 text-amber-950">{article.sections.caution}</p></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-black">5. 자주 묻는 질문</h2><p className="mt-3 text-sm leading-7 text-slate-600">{article.sections.faq}</p></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-black">6. 관련 기능</h2><div className="mt-3 flex flex-wrap gap-2">{article.relatedFeatures.map(feature => <span key={feature} className="rounded-full bg-violet-50 px-3 py-2 text-xs font-bold text-violet-700">{feature}</span>)}</div><h2 className="mt-6 text-lg font-black">7. 관련 도움말</h2><Link href={`/${locale}/help`} className="mt-3 inline-flex min-h-11 items-center font-black text-blue-700">Help Center에서 더 찾기 →</Link></section>
      </div>
    </article>
    <div className="mt-8 space-y-4"><HelpFeedback slug={slug} /><section className="rounded-2xl bg-slate-950 p-5 text-white"><h2 className="font-black">아직 해결되지 않았나요?</h2><p className="mt-2 text-sm text-slate-300">AI Help Assistant가 현재 도움말을 기준으로 먼저 찾아봅니다.</p><div className="mt-4 flex flex-wrap gap-2"><HelpAssistantButton category={article.category} /><Link href="/legal" className="inline-flex min-h-11 items-center rounded-xl border border-white/30 px-4 text-sm font-black">문의 안내</Link><Link href={safeReturn} className="inline-flex min-h-11 items-center px-3 text-sm font-black text-blue-200">원래 작업으로 돌아가기</Link></div></section></div>
  </main>;
}
