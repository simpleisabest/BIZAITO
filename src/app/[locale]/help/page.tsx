import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HelpAssistantButton } from "@/components/help/help-assistant-button";
import { HelpSearch } from "@/components/help/help-search";
import { normalizeLocale } from "@/lib/i18n/config";

export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
  const locale=normalizeLocale((await params).locale);
  return locale==="ko"
    ? {title:"도움말",description:"BIZAITO 기능과 문제 해결을 빠르게 찾는 Help Center",alternates:{canonical:"/ko/help"}}
    : {title:"도움말",description:"BIZAITO Help Center",robots:{index:false,follow:true}};
}
export default async function HelpCenterPage({params}:{params:Promise<{locale:string}>}){
  const locale=normalizeLocale((await params).locale);if(!locale)notFound();
  return <main className="phase4-support min-w-0 bg-neutral-50">
    <section className="border-b border-slate-200 bg-white"><div className="mx-auto max-w-6xl px-4 py-9 text-center sm:px-6 sm:py-12 lg:py-14"><p className="text-[11px] font-black tracking-[.18em] text-violet-700 sm:text-xs">BIZAITO HELP CENTER</p><h1 className="mx-auto mt-2 max-w-2xl text-balance text-[30px] font-black leading-[1.18] tracking-tight text-slate-950 sm:text-[36px] lg:text-[42px]">무엇을 도와드릴까요?</h1><p className="mt-3 text-sm leading-6 text-slate-600">기능 이름을 몰라도 자연스러운 문장으로 검색해 보세요.</p><div className="mt-5"><HelpSearch locale={locale}/></div></div></section>
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6"><div className="grid gap-4 md:grid-cols-3">
      <SupportCard step="1" title="HELP CENTER" description="공식 사용방법과 검증된 단계별 도움말을 검색합니다."><Link href={`/${locale}/help`} className="inline-flex min-h-11 items-center font-black text-blue-700">도움말 검색 →</Link></SupportCard>
      <SupportCard step="2" title="AI HELP" description="현재 페이지 맥락에서 관련 Help와 해결 Q&A를 우선 찾습니다."><HelpAssistantButton category="Help Center"/></SupportCard>
      <SupportCard step="3" title="Q&A CENTER" description="구체적인 문제와 공식·해결된 답변을 검색합니다."><Link href={`/${locale}/qna`} className="inline-flex min-h-11 items-center font-black text-blue-700">Q&amp;A 보기 →</Link></SupportCard>
    </div></section>
  </main>;
}
function SupportCard({step,title,description,children}:{step:string;title:string;description:string;children:React.ReactNode}){return <article className="rounded-2xl border border-slate-200 bg-white p-5"><span className="grid size-9 place-items-center rounded-xl bg-blue-700 text-xs font-black text-white">{step}</span><h2 className="mt-4 font-black">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p><div className="mt-4">{children}</div></article>}
