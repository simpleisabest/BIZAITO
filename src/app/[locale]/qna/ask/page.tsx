import Link from "next/link";
import { notFound } from "next/navigation";
import { QuestionForm } from "@/components/qna/question-form";
import { normalizeLocale } from "@/lib/i18n/config";

export default async function AskPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = normalizeLocale((await params).locale);
  if (!locale) notFound();
  return <main className="phase4-support mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
    <p className="text-xs font-semibold tracking-[.16em] text-neutral-500">Q&amp;A · ASK</p>
    <h1 className="mt-3 text-3xl font-semibold">구체적인 문제 질문하기</h1>
    <p className="mt-3 text-sm leading-6 text-slate-600">질문 전에 검색 결과를 확인하고, 계정·인증·결제 민감정보는 제외하세요.</p>
    <Link href={`/${locale}/qna`} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">Q&amp;A 검색으로 돌아가기</Link>
    <div className="mt-8"><QuestionForm /></div>
  </main>;
}
