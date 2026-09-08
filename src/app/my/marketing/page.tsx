import Link from "next/link";

const journey = [
  ["01", "Goal", "이번 주 상담 문의 3건 만들기", "목표를 직접 확인한 뒤 다음 단계로 이동합니다."],
  ["02", "Audience", "기존 고객 중 재상담이 필요한 사람", "실제 고객 목록을 임의 생성하거나 노출하지 않습니다."],
  ["03", "Channel", "NEWS · Blog · 직접 공유", "광고 계정과 외부 발송 채널은 연결 전입니다."],
  ["04", "Content", "고객 질문에 답하는 짧은 안내", "초안은 사실 검토와 회원 승인을 거쳐야 합니다."],
  ["05", "Execution readiness", "검토 필요", "대상·채널·콘텐츠 승인 전에는 실행할 수 없습니다."],
  ["06", "Results", "측정 전", "가짜 노출·Lead·성과 수치를 표시하지 않습니다."],
] as const;

export default function MarketingPage() {
  return <main className="min-w-0 bg-white px-4 py-8 text-neutral-950 sm:px-6 lg:py-12"><div className="mx-auto max-w-5xl">
    <header className="border-b border-neutral-200 pb-7"><p className="text-xs font-semibold tracking-[.16em] text-neutral-500">MARKETING · LOCAL MEMBER JOURNEY</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">고객에게 도움이 되는 다음 접점을 준비하세요.</h1><p className="mt-3 max-w-3xl text-sm leading-7 text-neutral-600">목표에서 결과 확인까지 순서대로 준비합니다. 이 화면은 로컬 Preview이며 광고 집행, 발송, Lead 생성 또는 성과 측정을 실행하지 않습니다.</p></header>
    <ol className="divide-y divide-neutral-200">{journey.map(([number,title,value,boundary])=><li key={title} className="grid gap-3 py-6 sm:grid-cols-[3rem_11rem_minmax(0,1fr)]"><span className="text-xs font-semibold text-neutral-400">{number}</span><h2 className="font-semibold">{title}</h2><div><p className="text-sm font-semibold text-neutral-900">{value}</p><p className="mt-1 text-sm leading-6 text-neutral-500">{boundary}</p></div></li>)}</ol>
    <section aria-labelledby="marketing-next-action" className="mt-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6"><div><p className="text-xs font-semibold text-amber-700">PREVIEW · NOT READY TO EXECUTE</p><h2 id="marketing-next-action" className="mt-2 text-lg font-semibold">다음 행동: 대상과 메시지를 직접 검토하세요.</h2><p className="mt-2 text-sm text-neutral-600">승인 전에는 외부 채널로 아무것도 전송하지 않습니다.</p></div><Link href="/my/customers" className="mt-4 inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white sm:mt-0">고객 DATA 확인</Link></section>
  </div></main>;
}
