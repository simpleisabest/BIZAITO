import Link from "next/link";
import { Container } from "@/components/ui";

type NextAction = Readonly<{ href: string; label: string; description: string }>;
type ServicePageShellProps = { eyebrow: string; title: string; description: string; status: string; statusDescription: string; actions: readonly NextAction[]; helpHref?: string };

export function ServicePageShell({ eyebrow, title, description, status, statusDescription, actions, helpHref = "/help" }: ServicePageShellProps) {
  return <main className="flex flex-1 bg-white py-12 text-neutral-950 sm:py-16 lg:py-20"><Container><div className="mx-auto max-w-4xl">
    <header className="border-b border-neutral-200 pb-8"><p className="text-xs font-semibold tracking-[.16em] text-neutral-500">{eyebrow}</p><h1 className="mt-3 break-keep text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1><p className="mt-4 max-w-2xl whitespace-pre-line text-base leading-7 text-neutral-600">{description}</p></header>
    <section aria-labelledby={`${eyebrow.toLowerCase()}-status`} className="grid gap-4 border-b border-neutral-200 py-7 sm:grid-cols-[10rem_minmax(0,1fr)]"><h2 id={`${eyebrow.toLowerCase()}-status`} className="font-semibold">현재 상태</h2><div><p className="text-sm font-semibold text-amber-700">{status}</p><p className="mt-2 text-sm leading-6 text-neutral-600">{statusDescription}</p></div></section>
    <section aria-labelledby={`${eyebrow.toLowerCase()}-actions`} className="py-7"><h2 id={`${eyebrow.toLowerCase()}-actions`} className="text-xl font-semibold">지금 할 수 있는 일</h2><div className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">{actions.map((action,index)=><article key={action.href} className="grid gap-3 py-5 sm:grid-cols-[2rem_minmax(0,1fr)_auto] sm:items-center"><span className="text-xs font-semibold text-neutral-400">0{index+1}</span><div><h3 className="font-semibold">{action.label}</h3><p className="mt-1 text-sm leading-6 text-neutral-500">{action.description}</p></div><Link href={action.href} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white">이동하기 →</Link></article>)}</div></section>
    <div className="flex flex-wrap gap-3 border-t border-neutral-200 pt-6"><Link href={helpHref} className="inline-flex min-h-12 items-center rounded-xl border border-neutral-300 px-5 text-sm font-semibold">HELP 보기</Link><Link href="/" className="inline-flex min-h-12 items-center px-3 text-sm font-semibold underline underline-offset-4">HOME으로 돌아가기</Link></div>
  </div></Container></main>;
}
