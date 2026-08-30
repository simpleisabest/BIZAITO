/* eslint-disable @typescript-eslint/no-unused-vars */
import Image from "next/image";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";

const samples = [
  ["신규회원이 5명 늘었습니다.", "AI가 신규회원 관리 업무를 준비했습니다.", "신규회원 관리", "INFO", "bg-blue-100 text-blue-700"],
  ["첫 매출이 발생했습니다.", "송도센터의 첫 거래 이벤트입니다.", "매출 확인", "HIGH", "bg-orange-100 text-orange-700"],
  ["새로운 기기에서 관리자 접속이 감지되었습니다.", "보안 확인 후 필요한 조치를 검토하세요.", "보안 확인", "CRITICAL", "bg-rose-100 text-rose-700"],
  ["이번 달 매출 목표를 달성했습니다.", "센터 성과가 목표 기준을 통과했습니다.", "성과 보기", "INFO", "bg-violet-100 text-violet-700"],
] as const;

export function NotificationMarkPreview() {
  return <section aria-labelledby="notification-mark-title" className="mt-5 rounded-3xl border border-orange-100 bg-gradient-to-br from-white to-orange-50/60 p-4 shadow-[0_10px_28px_rgba(15,23,42,.04)] sm:p-6"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-black tracking-[0.14em] text-orange-600">NOTIFICATION MARK · ORANGE A</p><h2 id="notification-mark-title" className="mt-1 text-lg font-black text-slate-950">Notification Preview</h2><p className="mt-1 text-xs text-slate-500">Push · PWA · App에서 재사용하는 compact identity DEMO</p></div><AdminStatusBadge label="#FF7A00" tone="demo" /></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{samples.map(([title, summary, action, priority, tone]) => <article className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm" key={title}><div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-950" aria-hidden="true"><Image src="/icons/bizaito-notification-a.svg" alt="" width={24} height={24} /></span><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="text-xs font-black text-slate-800">BIZAITO{priority === "CRITICAL" ? " 보안" : ""}</p><AdminStatusBadge label={priority} tone={priority === "CRITICAL" ? "critical" : priority === "HIGH" ? "warning" : "demo"} /></div><p className="mt-2 text-sm font-bold leading-5 text-slate-800">{title}</p><p className="mt-1 text-xs leading-5 text-slate-500">{summary}</p><button type="button" disabled className="mt-3 min-h-11 rounded-xl border border-orange-200 bg-orange-50 px-3 text-xs font-bold text-orange-700 disabled:cursor-not-allowed">{action}</button></div></div><p className="mt-3 border-t border-slate-100 pt-2 text-[10px] text-slate-400">방금 전 · DEMO notification</p></article>)}</div></section>;
}
