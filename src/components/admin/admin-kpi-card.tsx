import { AdminIcon } from "@/components/admin/admin-icon";
import { AdminStatusBadge, type AdminStatusTone } from "@/components/admin/admin-status-badge";
import type { AdminNavigationIcon } from "@/config/admin/navigation";

export function AdminKpiCard({ label, value = "—", supportingText, icon, status = "Not connected", tone = "unknown" }: { label: string; value?: string; supportingText: string; icon: AdminNavigationIcon; status?: string; tone?: AdminStatusTone }) {
  return (
    <article className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,.03)] transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_12px_30px_rgba(15,23,42,.06)] sm:p-5">
      <div className="flex items-start justify-between gap-3"><div className="grid size-9 place-items-center rounded-xl bg-slate-950 text-slate-300"><AdminIcon name={icon} className="size-[17px]" /></div><AdminStatusBadge label={status} tone={tone} /></div>
      <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-[-0.04em] text-slate-950">{value}</p>
      <p className="mt-2 text-xs leading-5 text-slate-500">{supportingText}</p>
    </article>
  );
}

