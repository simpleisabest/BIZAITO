import Link from "next/link";
import type { ReactNode } from "react";
import { getNextBestActions, roleGrowth } from "@/lib/lock-in/next-best-action";
import type { MyDashboardProps } from "./my-dashboard";
import { MemberPurposeOnboarding } from "./member-purpose-onboarding";
import { UnifiedWorkspaceOverview } from "./unified-workspace-overview";
import { CapabilityCommand } from "@/components/discovery/capability-command";

export function MemberHome(props: MyDashboardProps) {
  const name = props.displayName?.trim() || "회원";
  const customerCount = props.sales.customers.length;
  const activityCount = props.recentActivities.length;
  const nextActions = getNextBestActions("FREE", { profileCompletion: props.profileCompletion, customerCount, referralCount: props.referralCount, recentActivityCount: activityCount });
  const growth = roleGrowth.FREE;
  const assets = [
    { label: "내 DATA", value: customerCount, description: "고객·리드", href: "/my/customers", tone: "blue" },
    { label: "내 관계", value: props.referralCount, description: "직접 추천", href: "/my/referrals", tone: "purple" },
    { label: "내 콘텐츠", value: null, description: "저장 기반 준비 중", href: "/my/content", tone: "blue" },
    { label: "내 활동", value: activityCount, description: "최근 기록", href: "/my", tone: "orange" },
    { label: "내 추천", value: props.activeReferralCount, description: "활성 추천", href: "/my/referrals", tone: "purple" },
    { label: "내 성과", value: props.availableCredit, description: "확정 Credit", href: "/my/credits", tone: "orange" },
  ] as const;

  return <div className="lock-in-dashboard mx-auto max-w-[1520px] space-y-8">
    <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-[radial-gradient(circle_at_90%_15%,rgba(124,58,237,.16),transparent_30%),linear-gradient(135deg,#fff,#f7f9ff)] px-5 py-7 shadow-sm sm:px-8 lg:px-10"><div className="max-w-3xl"><p className="text-xs font-black tracking-[.16em] text-blue-700">MY BUSINESS HOME · {growth.current}</p><h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{name}님의 BIZAITO가 쌓이고 있습니다.</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">DATA, 관계, 콘텐츠와 활동을 한곳에서 이어가세요. 모든 데이터는 사용자의 것이며 내보내기와 계정 관리 경로를 숨기지 않습니다.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/my/data" className="inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-5 text-sm font-black text-white">내 DATA 쌓기</Link><Link href="/my/settings" className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-black text-slate-700">계정·데이터 설정</Link></div></div></section>

    <UnifiedWorkspaceOverview centers={props.accessibleCenters} today={props.sales.summary} />
    <MemberPurposeOnboarding />
    <CapabilityCommand compact />

    <section aria-labelledby="value-snapshot-title"><SectionHeading eyebrow="VALUE SNAPSHOT" title="BIZAITO에서 쌓인 나의 비즈니스 자산" description="현재 계정에서 확인된 값만 표시합니다." id="value-snapshot-title" /><div className="mt-4 grid gap-3 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">{assets.map(asset => <Link href={asset.href} key={asset.label} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200"><span className={`grid size-10 place-items-center rounded-xl ${tone[asset.tone]}`} aria-hidden="true">{asset.label.slice(1,2)}</span><p className="mt-4 text-xs font-black text-slate-500">{asset.label}</p><p className="mt-1 break-words text-xl font-black text-slate-950">{asset.value === null ? "준비 중" : asset.value > 0 ? asset.value.toLocaleString("ko-KR") : "시작 전"}</p><p className="mt-1 text-[11px] text-slate-500">{asset.description}</p></Link>)}</div></section>

    <section aria-labelledby="next-action-title" className="rounded-3xl border border-violet-200 bg-white p-5 shadow-sm sm:p-7"><SectionHeading eyebrow="NEXT BEST ACTION" title="지금 가장 가치 있는 다음 행동" description="AI 호출 없이 현재 상태를 기준으로 최대 3개만 추천합니다." id="next-action-title" /><div className="mt-5 grid gap-3 lg:grid-cols-3">{nextActions.map((action,index)=><Link href={action.href} key={action.label} className="group flex min-h-32 flex-col rounded-2xl border border-slate-200 p-5 hover:border-violet-300 hover:bg-violet-50/40"><span className="text-xs font-black text-orange-600">0{index+1}</span><h3 className="mt-3 font-black text-slate-950">{action.label}</h3><p className="mt-2 flex-1 text-xs leading-5 text-slate-600">{action.description}</p><span className="mt-3 text-xs font-black text-blue-700">시작하기 →</span></Link>)}</div></section>

    <div className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
      <section aria-labelledby="content-loop-title" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><SectionHeading eyebrow="CONTENT LOOP" title="콘텐츠 이어보기" description="최근 본 콘텐츠와 저장 콘텐츠는 신뢰 가능한 저장 기록이 연결된 뒤 표시합니다." id="content-loop-title" /><EmptyState title="아직 이어볼 콘텐츠가 없습니다." description="NEWS에서 관심 콘텐츠를 발견해 첫 흐름을 시작하세요." href="/news" action="NEWS 둘러보기" helpHref="/ko/help/using-news" /></section>
      <section aria-labelledby="activity-loop-title" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><SectionHeading eyebrow="NEW CHANGES" title="새로운 활동" description="내 계정의 최근 활동만 표시합니다." id="activity-loop-title" />{props.recentActivities.length ? <ol className="mt-5 space-y-2">{props.recentActivities.slice(0,5).map(item=><li key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3"><p className="text-sm font-bold text-slate-800">{activityLabel(item.event_type)}</p><p className="mt-1 text-xs text-slate-500">{new Date(item.occurred_at).toLocaleDateString("ko-KR")} · {item.source}</p></li>)}</ol> : <EmptyState title="새로운 활동이 없습니다." description="DATA, 콘텐츠 또는 추천 활동을 시작하면 이곳에서 이어볼 수 있습니다." href="/my/data" action="내 DATA 시작" helpHref="/ko/help/data-start" />}</section>
    </div>

    <div className="grid gap-6 lg:grid-cols-3">
      <SummaryPanel title="DATA · CRM" description="고객과 후속 행동"><Stat label="활성 고객" value={customerCount} /><Stat label="오늘 일정" value={props.sales.summary.todayCount} /><Link href="/my/customers" className="mt-4 inline-flex min-h-11 items-center text-sm font-black text-blue-700">고객 DATA 보기 →</Link></SummaryPanel>
      <SummaryPanel title="REFERRAL" description="직접 추천 1명 · 10% 원칙"><Stat label="직접 추천" value={props.referralCount} /><Stat label="Qualified" value={props.qualifiedReferralCount} /><Stat label="이번 달 Credit" value={props.monthlyReferralCredit} /><Link href="/my/referrals" className="mt-4 inline-flex min-h-11 items-center text-sm font-black text-blue-700">추천 성과 보기 →</Link></SummaryPanel>
      <SummaryPanel title="REVENUE" description="실제 지급·결제 실행 없음"><Stat label="확정 Credit" value={props.availableCredit} /><p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">예상·보류·지급완료 정산은 연결된 실제 기록이 없어 표시하지 않습니다.</p><Link href="/my/credits" className="mt-4 inline-flex min-h-11 items-center text-sm font-black text-blue-700">Credit 내역 보기 →</Link></SummaryPanel>
    </div>

    <section aria-labelledby="growth-title" className="rounded-3xl bg-slate-950 p-5 text-white sm:p-7"><SectionHeading eyebrow="ROLE GROWTH" title={`${growth.current}에서 가능한 것`} description="강제 업그레이드 없이 현재 기능과 다음 단계의 차이를 안내합니다." id="growth-title" dark /><div className="mt-5 grid gap-4 md:grid-cols-2"><div className="rounded-2xl bg-white/10 p-5"><p className="text-xs font-black text-blue-200">현재 가능한 것</p><ul className="mt-3 space-y-2 text-sm">{growth.available.map(item=><li key={item}>✓ {item}</li>)}</ul></div><div className="rounded-2xl border border-white/15 p-5"><p className="text-xs font-black text-orange-300">다음 단계에서 열리는 것 · {growth.next}</p><ul className="mt-3 space-y-2 text-sm text-slate-300">{growth.unlocks.map(item=><li key={item}>→ {item}</li>)}</ul></div></div></section>

    <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm leading-7 text-emerald-950"><strong>ETHICAL LOCK-IN</strong><p>나갈 수 있지만 계속 쓰고 싶은 운영 가치를 만듭니다. 데이터 export, 계정 삭제와 동의 관리는 <Link href="/my/settings" className="inline-flex min-h-11 items-center px-3 font-black underline">설정</Link>에서 계속 접근할 수 있습니다.</p></section>
  </div>;
}

function SectionHeading({ eyebrow,title,description,id,dark=false }:{eyebrow:string;title:string;description:string;id:string;dark?:boolean}) { return <div><p className={`text-[10px] font-black tracking-[.16em] ${dark?"text-violet-300":"text-blue-700"}`}>{eyebrow}</p><h2 id={id} className={`mt-2 text-xl font-black sm:text-2xl ${dark?"text-white":"text-slate-950"}`}>{title}</h2><p className={`mt-2 text-sm leading-6 ${dark?"text-slate-300":"text-slate-600"}`}>{description}</p></div>; }
function EmptyState({title,description,href,action,helpHref}:{title:string;description:string;href:string;action:string;helpHref?:string}) { return <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center"><p className="font-black text-slate-800">{title}</p><p className="mt-2 text-xs leading-5 text-slate-500">{description}</p><div className="mt-4 flex flex-wrap justify-center gap-2"><Link href={href} className="inline-flex min-h-11 items-center rounded-xl bg-white px-4 text-sm font-black text-blue-700 shadow-sm">{action}</Link>{helpHref ? <Link href={helpHref} className="inline-flex min-h-11 items-center rounded-xl border border-blue-200 px-4 text-sm font-black text-blue-700">도움말 보기</Link> : null}</div></div>; }
function SummaryPanel({title,description,children}:{title:string;description:string;children:ReactNode}) { return <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-black tracking-[.12em] text-violet-700">{title}</p><h2 className="mt-2 font-black text-slate-950">{description}</h2><div className="mt-4 space-y-2">{children}</div></section>; }
function Stat({label,value}:{label:string;value:number}) { return <div className="flex min-h-11 items-center justify-between rounded-xl bg-slate-50 px-3 text-sm"><span className="font-bold text-slate-600">{label}</span><strong className="text-slate-950">{value > 0 ? value.toLocaleString("ko-KR") : "기록 없음"}</strong></div>; }
function activityLabel(value:string) { return value.replaceAll("_"," ").toLowerCase().replace(/^./,letter=>letter.toUpperCase()); }
const tone = { blue:"bg-blue-50 text-blue-700", purple:"bg-violet-50 text-violet-700", orange:"bg-orange-50 text-orange-700" } as const;
