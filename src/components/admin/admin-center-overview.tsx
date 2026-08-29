import { AdminIcon } from "@/components/admin/admin-icon";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";

export function AdminCenterOverview() {
  return (
    <section aria-labelledby="center-overview-title" className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,.03)]">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6"><div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue-600">Multi-tenant network</p><h2 id="center-overview-title" className="mt-1 text-lg font-bold tracking-tight">Center performance</h2><p className="mt-1 text-xs text-slate-500">Physical, Digital, and Partner center control plane.</p></div><AdminStatusBadge label="Coming soon" tone="coming_soon" /></header>
      <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400"><tr>{["Center", "Type", "Manager", "Members", "Campaigns", "Revenue", "Status"].map((heading) => <th key={heading} className="px-5 py-3 font-semibold">{heading}</th>)}</tr></thead></table></div>
      <div className="grid min-h-44 place-items-center p-6 text-center"><div><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-600"><AdminIcon name="centers" className="size-5" /></span><p className="mt-4 text-sm font-semibold text-slate-700">Center domain is not connected</p><p className="mt-1 max-w-md text-xs leading-5 text-slate-400">No center records are synthesized. Tenant-scoped server context and RLS must exist before connection.</p></div></div>
    </section>
  );
}

