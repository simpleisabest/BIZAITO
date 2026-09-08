"use client";

export default function MyWorkspaceError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="px-4 py-10"><section className="mx-auto max-w-xl rounded-3xl border border-red-200 bg-white p-7 text-center"><p className="text-xs font-black tracking-[.13em] text-red-700">WORKSPACE LOAD ERROR</p><h1 className="mt-3 text-2xl font-black text-slate-950">업무공간을 불러오지 못했습니다.</h1><p className="mt-3 text-sm leading-6 text-slate-600">권한을 추정해 화면을 채우지 않습니다. 잠시 후 다시 확인해 주세요.</p><button type="button" onClick={reset} className="mt-5 min-h-11 rounded-xl bg-slate-950 px-5 text-sm font-black text-white">다시 시도</button></section></div>;
}
