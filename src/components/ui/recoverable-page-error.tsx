"use client";

import Link from "next/link";

export function RecoverablePageError({ title, reset }: { title: string; reset: () => void }) {
  return <main className="bg-white px-4 py-12"><section role="alert" className="mx-auto max-w-xl border-l-2 border-red-500 px-5 py-2"><p className="text-xs font-semibold text-red-700">다시 확인이 필요합니다</p><h1 className="mt-2 text-2xl font-semibold text-neutral-950">{title}</h1><p className="mt-3 text-sm leading-6 text-neutral-600">내부 오류 정보는 표시하지 않습니다. 다시 시도하거나 다른 시작점으로 이동할 수 있습니다.</p><div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={reset} className="min-h-12 rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white">다시 시도</button><Link href="/" className="inline-flex min-h-12 items-center rounded-xl border border-neutral-300 px-5 text-sm font-semibold">HOME</Link><Link href="/help" className="inline-flex min-h-12 items-center px-3 text-sm font-semibold underline underline-offset-4">HELP</Link></div></section></main>;
}
