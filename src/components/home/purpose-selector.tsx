import Link from "next/link";

const purposes=[
  ["고객을 찾고 싶어요","/data","◎","DATA·고객DB"],["홍보하고 싶어요","/ai-sales","◈","AI SALES·콘텐츠"],["판매하고 싶어요","/market","◇","상품·판매"],
  ["고객을 관리하고 싶어요","/data","▦","DATA·CRM"],["AI를 배우고 싶어요","/academy","△","ACADEMY"],["Consultant로 활동하고 싶어요","/pro","♙","Consultant"],
  ["콘텐츠를 만들고 싶어요","/projects","✦","PROJECTS·제작자"],["센터를 운영하고 싶어요","/business","⌂","CENTER · COMING"],["협회·단체·모임을 운영하고 싶어요","/ko/organizations","◎","ORGANIZATION"],
] as const;

export function PurposeSelector(){return <section aria-labelledby="purpose-title" className="border-y border-slate-200 bg-slate-50 py-14 sm:py-16"><div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8"><div className="max-w-2xl"><p className="text-xs font-black tracking-[.18em] text-violet-700">CHOOSE YOUR PURPOSE</p><h2 id="purpose-title" className="mt-3 text-3xl font-black tracking-tight text-slate-950">무엇을 해결하고 싶으세요?</h2><p className="mt-3 text-sm leading-7 text-slate-600">기능 이름을 몰라도 괜찮습니다. 지금 필요한 결과를 선택하면 가장 가까운 시작점으로 안내합니다.</p></div><ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{purposes.map(([title,href,icon,feature])=><li key={title}><Link href={href} className="group flex min-h-28 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"><span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-xl font-black text-blue-700">{icon}</span><span className="min-w-0"><strong className="block text-base font-black text-slate-950">{title}</strong><span className="mt-1 block text-xs font-bold text-violet-700">{feature} →</span></span></Link></li>)}</ul></div></section>}
