import { AdminStatusBadge } from "@/components/admin/admin-status-badge";

const metrics = ["Member Growth", "Center Growth", "Revenue", "Campaign Performance", "DATA Growth"];

export function AdminBusinessOverview() {
  return (
    <section aria-labelledby="business-overview-title" className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,.03)]">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6"><div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue-600">Business intelligence</p><h2 id="business-overview-title" className="mt-1 text-lg font-bold tracking-tight text-slate-950">Ecosystem performance</h2><p className="mt-1 text-xs text-slate-500">Analytics connection points across the BIZAITO operating system.</p></div><AdminStatusBadge label="Not connected" /></header>
      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_11rem]">
        <div className="relative h-60 overflow-hidden rounded-2xl border border-dashed border-slate-200 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:40px_40px]">
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/30 to-transparent" />
          <svg viewBox="0 0 640 220" preserveAspectRatio="none" className="absolute inset-x-6 bottom-8 h-32 w-[calc(100%-3rem)] text-blue-500/30" aria-hidden="true"><path d="M0 165 C90 150 115 105 205 120 S350 55 435 86 S555 35 640 48" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="7 7" /></svg>
          <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-sm font-semibold text-slate-700">Analytics pipeline not connected</p><p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">No synthetic trend or revenue data is displayed.</p></div></div>
        </div>
        <ul className="space-y-2" aria-label="Future analytics metrics">{metrics.map((metric) => <li key={metric} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-600"><span className="size-1.5 rounded-full bg-slate-300" />{metric}</li>)}</ul>
      </div>
    </section>
  );
}

