import { AdminIcon } from "@/components/admin/admin-icon";
import { AdminStatusBadge, type AdminStatusTone } from "@/components/admin/admin-status-badge";
import type { AdminNavigationIcon } from "@/config/admin/navigation";

const iconTones = { lavender: "bg-violet-100 text-violet-600 shadow-violet-100", blue: "bg-blue-100 text-blue-600 shadow-blue-100", mint: "bg-emerald-100 text-emerald-600 shadow-emerald-100", orange: "bg-orange-100 text-orange-600 shadow-orange-100", indigo: "bg-indigo-100 text-indigo-600 shadow-indigo-100" } as const;
const sparklineTones = { lavender: "from-violet-200 to-fuchsia-500", blue: "from-blue-200 to-blue-500", mint: "from-emerald-200 to-teal-500", orange: "from-orange-200 to-orange-500", indigo: "from-indigo-200 to-violet-500" } as const;

export function AdminKpiCard({ label, value = "—", supportingText, icon, status = "연결 안 됨", tone = "unknown", trend = "비교 데이터 없음", sparkline = [20, 28, 24, 38, 34, 48, 44], iconTone = "blue" }: { label: string; value?: string; supportingText: string; icon: AdminNavigationIcon; status?: string; tone?: AdminStatusTone; trend?: string; sparkline?: readonly number[]; iconTone?: keyof typeof iconTones }) {
  return (
    <article className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_8px_26px_rgba(15,23,42,.045)] transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-[0_16px_34px_rgba(76,29,149,.08)] sm:p-5">
      <div className="flex items-start justify-between gap-3"><div className={`grid size-11 place-items-center rounded-full shadow-lg ${iconTones[iconTone]}`}><AdminIcon name={icon} className="size-[19px]" /></div><AdminStatusBadge label={status} tone={tone} /></div>
      <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-[-0.04em] text-slate-950">{value}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0"><p className="text-[11px] font-semibold text-slate-600">{trend}</p><p className="mt-1 text-xs leading-5 text-slate-500">{supportingText}</p></div>
        <div className="flex h-10 shrink-0 items-end gap-1" aria-label={`${label} 데모 추이 그래프`}>{sparkline.map((height, index) => <span key={`${height}-${index}`} className={`w-1.5 rounded-full bg-gradient-to-t ${sparklineTones[iconTone]}`} style={{ height: `${height}%` }} />)}</div>
      </div>
    </article>
  );
}
