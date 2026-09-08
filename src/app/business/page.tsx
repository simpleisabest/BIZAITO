import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "BUSINESS | BIZAITO", description: "사업 DATA, 진단 준비, 실행 작업공간과 기회를 사실적인 상태로 확인합니다." };
const steps = [
  { status: "ACTIVE", tone: "text-emerald-700", title: "사업 DATA 살펴보기", problem: "현재 판단 근거가 흩어져 있습니다.", opportunity: "출처와 이용 권한이 표시된 공개 DATA sample을 확인합니다.", href: "/data", action: "DATA 둘러보기" },
  { status: "COMING SOON", tone: "text-neutral-500", title: "Business Score", problem: "사업 상태를 비교할 검증 기준이 아직 없습니다.", opportunity: "근거가 보이는 rule-based 진단을 준비 중이며 실제 점수는 산출하지 않습니다.", href: "/tools", action: "준비 상태 확인" },
  { status: "PREVIEW", tone: "text-amber-700", title: "Business Builder", problem: "아이디어를 실행 순서로 정리하기 어렵습니다.", opportunity: "회원 작업공간에서 사업 설계 Preview를 확인합니다.", href: "/my/business", action: "작업공간 열기" },
  { status: "PREVIEW", tone: "text-amber-700", title: "프로젝트 기회", problem: "제작 의뢰와 협업 기회를 발견하기 어렵습니다.", opportunity: "공개 진입점을 확인합니다. 실제 계약·거래는 연결되지 않았습니다.", href: "/projects", action: "프로젝트 보기" },
] as const;

export default function BusinessHubPage() {
  return <main className="min-w-0 bg-white px-4 py-12 text-neutral-950 sm:px-6 sm:py-16"><div className="mx-auto w-full max-w-6xl">
    <header className="max-w-3xl"><p className="text-xs font-semibold tracking-[.16em] text-neutral-500">BUSINESS JOURNEY · HONEST STATUS</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">현재 상태에서 다음 행동을 찾으세요.</h1><p className="mt-4 text-sm leading-7 text-neutral-600 sm:text-base">문제와 기회를 확인하고 검증 가능한 한 단계로 이동합니다. 실제 사업 점수, 금융 분석과 성과 데이터는 연결 전까지 결과처럼 표시하지 않습니다.</p></header>
    <ol className="mt-9 divide-y divide-neutral-200 border-y border-neutral-200">{steps.map((step,index)=><li key={step.title} className="grid min-w-0 gap-3 py-6 md:grid-cols-[3rem_minmax(0,1fr)_auto] md:items-center"><span className="text-xs font-semibold text-neutral-400">0{index+1}</span><div><div className="flex flex-wrap items-center gap-3"><h2 className="text-lg font-semibold">{step.title}</h2><span className={`text-[10px] font-semibold ${step.tone}`}>{step.status}</span></div><p className="mt-2 text-sm text-neutral-700"><strong>현재 문제</strong> · {step.problem}</p><p className="mt-1 text-sm leading-6 text-neutral-500"><strong>기회</strong> · {step.opportunity}</p></div><Link href={step.href} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500">{step.action}</Link></li>)}</ol>
    <section aria-labelledby="business-boundary-title" className="mt-8 border-l-2 border-neutral-300 px-5 py-2"><h2 id="business-boundary-title" className="font-semibold">현재 검증 경계</h2><p className="mt-2 text-sm leading-6 text-neutral-600">이 화면은 공개 Frontend 안내입니다. 저장, AI 진단, Passport 발급, 권한 변경, 결제, 계약 및 금융 DATA 연결을 실행하지 않습니다.</p><Link href="/help" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-neutral-950 underline underline-offset-4">HELP에서 시작점 확인하기 →</Link></section>
  </div></main>;
}
