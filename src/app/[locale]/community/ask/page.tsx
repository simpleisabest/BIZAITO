import Link from "next/link";
import { notFound } from "next/navigation";
import { CommunityQuestionForm } from "@/components/community/community-question-form";
import { normalizeLocale } from "@/lib/i18n/config";

export default async function CommunityAskPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = normalizeLocale((await params).locale);
  if (!locale) notFound();
  return <main className="phase4-support mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
    <p className="text-xs font-semibold tracking-[.16em] text-neutral-500">BUSINESS SQUARE · ASK</p>
    <h1 className="mt-3 text-3xl font-semibold">현장의 문제를 질문하세요</h1>
    <p className="mt-3 text-sm leading-7 text-slate-600">AI가 먼저 확인 순서를 제안하고, 관련 HELP·Q&amp;A·Seller OS로 연결합니다.</p>
    <Link href={`/${locale}/community`} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">비즈니스 광장으로 돌아가기</Link>
    <div className="mt-8"><CommunityQuestionForm /></div>
  </main>;
}
