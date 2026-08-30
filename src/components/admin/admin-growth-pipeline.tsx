import { AdminIcon } from "@/components/admin/admin-icon";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";

const stages = [
  { label: "일반 회원", count: "128,540명", conversion: "100%", trend: "+8.4%", icon: "members" as const, tone: "bg-blue-100 text-blue-600" },
  { label: "활성 회원", count: "48,265명", conversion: "37.5%", trend: "+7.1%", icon: "refresh" as const, tone: "bg-cyan-100 text-cyan-600" },
  { label: "우수 회원", count: "8,742명", conversion: "18.1%", trend: "+3.1%", icon: "sparkles" as const, tone: "bg-yellow-100 text-yellow-700" },
  { label: "센터장 후보", count: "352명", conversion: "4.0%", trend: "+1.2%", icon: "centers" as const, tone: "bg-pink-100 text-pink-600" },
  { label: "센터장", count: "36명", conversion: "10.2%", trend: "데모", icon: "overview" as const, tone: "bg-orange-100 text-orange-600" },
] as const;

export function AdminGrowthPipeline() {
  return <section aria-labelledby="growth-pipeline-title" className="h-full rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.04)] sm:p-6"><header className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-black tracking-[.12em] text-pink-500">MEMBER GROWTH</p><h2 id="growth-pipeline-title" className="mt-1 text-xl font-black tracking-tight text-slate-950">성장 파이프라인</h2><p className="mt-1 break-keep text-xs text-slate-500">회원에서 센터장으로 이어지는 데모 성장 경로</p></div><AdminStatusBadge label="데모 데이터" tone="demo" /></header><ol className="mt-6 space-y-3" aria-label="데모 회원 성장 단계">{stages.map((stage,index) => <li key={stage.label} className="relative flex items-center gap-3 rounded-2xl bg-slate-50/70 p-3"><span className={`grid size-10 shrink-0 place-items-center rounded-full shadow-sm ${stage.tone}`}><AdminIcon name={stage.icon} className="size-4" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-baseline justify-between gap-1"><p className="break-keep text-xs font-bold text-slate-700">{stage.label}</p><p className="text-sm font-black text-slate-950">{stage.count}</p></div><div className="mt-1 flex justify-between text-[10px]"><span className="text-slate-400">전환율 {stage.conversion}</span><span className="font-bold text-emerald-600">{stage.trend}</span></div></div>{index < stages.length-1 ? <AdminIcon name="chevron" className="absolute -bottom-2.5 left-6 z-10 size-4 rotate-180 rounded-full bg-white p-0.5 text-slate-300" /> : null}</li>)}</ol><button type="button" disabled className="mt-5 min-h-10 w-full rounded-xl border border-pink-100 bg-pink-50 text-xs font-bold text-pink-600">성장 리그 보기 · 준비 중</button></section>;
}
