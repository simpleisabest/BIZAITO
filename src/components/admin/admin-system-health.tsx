import { AdminStatusBadge } from "@/components/admin/admin-status-badge";

const services = ["API", "Database", "Authentication", "Storage", "Backup", "Security", "Migration"];

export function AdminSystemHealth() {
  return (
    <section aria-labelledby="system-health-title" className="rounded-2xl border border-slate-200/80 bg-[#0d1528] p-5 text-white shadow-xl shadow-slate-900/5 sm:p-6">
      <header><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-300">Infrastructure</p><h2 id="system-health-title" className="mt-1 text-lg font-bold">System health</h2><p className="mt-1 text-xs leading-5 text-slate-400">No live health endpoint is connected.</p></header>
      <ul className="mt-5 divide-y divide-white/8">{services.map((service) => <li key={service} className="flex items-center justify-between gap-3 py-3"><span className="flex items-center gap-2 text-xs font-medium text-slate-300"><span className="size-1.5 rounded-full bg-slate-600" />{service}</span><AdminStatusBadge label="Unknown" inverse /></li>)}</ul>
    </section>
  );
}
