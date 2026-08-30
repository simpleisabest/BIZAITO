import Image from "next/image";
import Link from "next/link";

import { AdminIcon } from "@/components/admin/admin-icon";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { CenterEventEnginePreview } from "@/components/center/center-event-engine-preview";
import { NotificationMarkPreview } from "@/components/center/notification-mark-preview";

const topTasks = [
  { number: "01", title: "미응답 고객 3명 다시 연락하기", priority: "높음", time: "약 20분", reason: "48시간 이상 답이 없는 고객이 있어 오늘 먼저 연결하면 상담 전환 가능성이 높습니다.", tone: "critical" as const },
  { number: "02", title: "상담 예정 고객 4명 확인하기", priority: "중요", time: "약 15분", reason: "오늘 예약된 상담의 메모와 제안 자료를 미리 확인하세요.", tone: "warning" as const },
  { number: "03", title: "이번 달 목표까지 필요한 매출 확인하기", priority: "추천", time: "약 10분", reason: "목표까지 남은 금액을 확인하면 오늘의 우선 고객을 정할 수 있습니다.", tone: "demo" as const },
];

const todayMetrics = [
  ["신규 고객", "8명", "어제보다 +2명", "bg-blue-100 text-blue-700"],
  ["상담 예정", "4건", "첫 상담 10:30", "bg-violet-100 text-violet-700"],
  ["미처리 업무", "6건", "주의 1건 포함", "bg-orange-100 text-orange-700"],
  ["오늘 매출", "₩2.4M", "목표의 38%", "bg-emerald-100 text-emerald-700"],
  ["이번 달 매출", "₩18.6M", "목표 ₩30M", "bg-fuchsia-100 text-fuchsia-700"],
  ["목표 달성률", "62%", "D-12", "bg-indigo-100 text-indigo-700"],
  ["재구매", "32.4%", "지난달 +4.1%p", "bg-pink-100 text-pink-700"],
  ["정산 예정", "₩1.8M", "D-3", "bg-amber-100 text-amber-700"],
] as const;

const notifications = [
  ["업무", "미응답 고객 3명 후속 연락이 필요합니다.", "10분 전", false, "bg-orange-100 text-orange-700"],
  ["고객", "오늘 상담 예정 4건이 등록되었습니다.", "35분 전", false, "bg-blue-100 text-blue-700"],
  ["AI", "송도센터의 오늘 우선 업무를 준비했습니다.", "1시간 전", true, "bg-violet-100 text-violet-700"],
  ["정산", "이번 달 정산 예정일이 3일 남았습니다.", "어제", true, "bg-emerald-100 text-emerald-700"],
] as const;

function PanelTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action?: string }) {
  return <div className="flex items-end justify-between gap-3"><div><p className="text-[10px] font-black tracking-[0.14em] text-violet-600">{eyebrow}</p><h2 className="mt-1 text-lg font-black tracking-[-.025em] text-slate-950">{title}</h2></div>{action ? <button type="button" disabled className="min-h-11 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-500 disabled:cursor-not-allowed">{action}</button> : null}</div>;
}

export default function CenterPreviewPage() {
  return <main className="center-preview-page min-h-dvh bg-[#f5f7fb] text-slate-950">
    <div className="mx-auto w-full max-w-6xl px-3 pb-10 pt-3 sm:px-6 sm:pt-5 lg:px-8">
      <header className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-[0_6px_20px_rgba(15,23,42,.04)] sm:px-5"><Link href="/center-preview" aria-label="BIZAITO 센터 홈" className="flex min-h-11 items-center"><Image src="/bizaito-logo-transparent.png" alt="BIZAITO" width={1301} height={479} priority className="h-10 w-28 object-contain sm:h-11 sm:w-36" /></Link><div className="flex items-center gap-2"><button type="button" disabled className="grid size-11 place-items-center rounded-xl border border-orange-100 bg-orange-50 text-orange-500 disabled:cursor-not-allowed" aria-label="알림센터"><AdminIcon name="bell" className="size-5" /></button><div className="hidden text-right sm:block"><p className="text-xs font-black text-slate-800">송도센터장</p><p className="text-[10px] text-slate-400">Partner Center</p></div><span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-xs font-black text-white" aria-label="송도센터장 프로필">SJ</span></div></header>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"><p>2026년 8월 30일 일요일 · 송도센터</p><AdminStatusBadge label="DEMO DATA ONLY" tone="demo" /></div>

      <section aria-labelledby="morning-manager-title" className="mt-3 rounded-3xl border border-violet-200/80 bg-gradient-to-br from-white via-violet-50/60 to-orange-50/70 p-4 shadow-[0_12px_34px_rgba(76,29,149,.08)] sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-black tracking-[0.15em] text-violet-600">AI MORNING MANAGER</p><h1 id="morning-manager-title" className="mt-2 text-2xl font-black tracking-[-.04em] text-slate-950 sm:text-3xl">좋은 아침입니다,<br className="sm:hidden" /> 송도센터장님.</h1><p className="mt-3 text-sm leading-6 text-slate-600">오늘 송도는 맑고 활동하기 좋은 날입니다.<br />AI가 오늘 센터 상황을 분석해 가장 중요한 업무 3건을 준비했습니다.</p></div><div className="grid size-14 place-items-center rounded-2xl bg-orange-100 text-3xl" aria-label="맑은 날씨 DEMO">☀️</div></div><div className="mt-5 flex flex-wrap items-center gap-2"><AdminStatusBadge label="날씨 DEMO" tone="demo" /><span className="text-xs text-slate-500">맑음 · 24°C · 실제 날씨 API 미연결</span></div><button type="button" disabled className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-sm font-black text-white shadow-md shadow-violet-200 disabled:cursor-not-allowed disabled:opacity-80 sm:w-auto">오늘 업무 시작 <AdminIcon name="arrow" className="size-4" /></button></section>

      <section aria-labelledby="critical-alert-title" className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 shadow-[0_6px_18px_rgba(225,29,72,.06)] sm:p-5"><div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-100 text-rose-600"><AdminIcon name="security" className="size-5" /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 id="critical-alert-title" className="text-sm font-black text-rose-900">주의 필요 1건</h2><AdminStatusBadge label="CRITICAL · DEMO" tone="critical" /></div><p className="mt-1 text-sm font-semibold leading-6 text-rose-800">고객 상담 1건이 48시간 이상 미처리되었습니다.</p><button type="button" disabled className="mt-3 min-h-11 rounded-xl border border-rose-200 bg-white px-3 text-xs font-bold text-rose-700 disabled:cursor-not-allowed">업무 확인하기</button></div></div></section>

      <section aria-labelledby="top-tasks-title" className="mt-5 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_10px_28px_rgba(15,23,42,.045)] sm:p-6"><PanelTitle eyebrow="TODAY'S TOP 3" title="오늘 가장 중요한 업무" action="전체 업무 보기" /><div id="top-tasks-title" className="mt-4 grid gap-3 lg:grid-cols-3">{topTasks.map((task) => <article className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4" key={task.number}><div className="flex items-start justify-between gap-2"><span className="text-2xl font-black tracking-[-.05em] text-violet-200">{task.number}</span><AdminStatusBadge label={task.priority} tone={task.tone} /></div><h3 className="mt-2 text-sm font-black leading-5 text-slate-800">{task.title}</h3><p className="mt-2 text-xs font-semibold text-slate-500">예상 {task.time}</p><p className="mt-2 text-xs leading-5 text-slate-500">{task.reason}</p><button type="button" disabled className="mt-4 min-h-11 w-full rounded-xl border border-violet-200 bg-white text-xs font-black text-violet-700 disabled:cursor-not-allowed">업무 시작</button></article>)}</div></section>

      <section aria-labelledby="center-today-title" className="mt-5 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_10px_28px_rgba(15,23,42,.045)] sm:p-6"><PanelTitle eyebrow="CENTER TODAY" title="오늘 센터 현황" /><div id="center-today-title" className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">{todayMetrics.map(([label, value, note, tone]) => <article className="rounded-2xl border border-slate-100 p-3" key={label}><span className={`grid size-9 place-items-center rounded-xl ${tone}`}><AdminIcon name={label === "오늘 매출" || label === "이번 달 매출" || label === "정산 예정" ? "payments" : label === "미처리 업무" ? "security" : "overview"} className="size-4" /></span><p className="mt-3 text-[11px] font-semibold text-slate-400">{label}</p><p className="mt-0.5 text-lg font-black tracking-[-.03em] text-slate-800">{value}</p><p className="mt-1 text-[10px] text-slate-500">{note}</p></article>)}</div></section>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_.9fr]"><section aria-labelledby="daily-story-title" className="rounded-3xl border border-orange-100 bg-gradient-to-br from-orange-50/80 to-white p-4 shadow-[0_10px_28px_rgba(15,23,42,.04)] sm:p-6"><PanelTitle eyebrow="BIZAITO DAILY STORY" title="오늘의 이야기" /><blockquote id="daily-story-title" className="mt-4 border-l-2 border-orange-300 pl-4 text-base font-bold leading-7 text-slate-700">“결과가 늦게 오는 날도 있습니다.<br />씨앗을 심은 날과 열매를 거두는 날은 같지 않습니다.”</blockquote><p className="mt-4 text-sm leading-6 text-slate-600">오늘은 지난 7일 동안 놓친 고객 중 한 사람에게 다시 연락해보세요.</p><div className="mt-4 flex items-center gap-2"><AdminStatusBadge label="DEMO ORIGINAL CONTENT" tone="demo" /><button type="button" disabled className="min-h-11 rounded-xl border border-orange-200 bg-white px-3 text-xs font-bold text-orange-700 disabled:cursor-not-allowed">오늘의 이야기 보기</button></div></section>

      <section aria-labelledby="notifications-title" className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_10px_28px_rgba(15,23,42,.04)] sm:p-6"><PanelTitle eyebrow="NOTIFICATION CENTER" title="알림센터" action="모두 보기" /><div id="notifications-title" className="mt-3 divide-y divide-slate-100">{notifications.map(([type, message, time, read, tone]) => <div className="flex items-start gap-3 py-3 first:pt-0 last:pb-0" key={message}><span className={`grid size-9 shrink-0 place-items-center rounded-xl text-[10px] font-black ${tone}`}>{type.slice(0, 1)}</span><div className="min-w-0 flex-1"><p className={`text-xs leading-5 ${read ? "text-slate-500" : "font-bold text-slate-800"}`}>{message}</p><p className="mt-0.5 text-[10px] text-slate-400">{time}{read ? " · 읽음" : " · 안읽음"}</p></div>{!read ? <span className="mt-1 size-2 rounded-full bg-blue-500" aria-label="읽지 않은 알림" /> : null}</div>)}</div><p className="mt-4 border-t border-slate-100 pt-3 text-[10px] leading-4 text-slate-400">향후 Web Push / PWA 전달채널과 발송·도달·열람·클릭·재접속을 측정할 수 있도록 설계합니다.</p></section></div>

      <section aria-labelledby="engagement-flow-title" className="mt-5 rounded-3xl border border-indigo-100 bg-indigo-50/60 p-4 sm:p-5"><div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-100 text-indigo-700"><AdminIcon name="sparkles" className="size-5" /></span><div><h2 id="engagement-flow-title" className="text-sm font-black text-indigo-900">AI 개인화 흐름 · Preview</h2><p className="mt-1 text-xs leading-5 text-indigo-800/75">날씨/요일 + 센터 상태 + 최근 활동 + 미처리 업무 + 성과 + 위험 이벤트 → AI PERSONALIZATION → MORNING BRIEF · DAILY STORY · TASK · ALERT → CENTER ADMIN ACTION → RESULT MEASUREMENT</p></div></div></section>
      <CenterEventEnginePreview />
      <NotificationMarkPreview />
    </div>
  </main>;
}
