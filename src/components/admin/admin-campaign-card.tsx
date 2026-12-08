import Link from "next/link";

import { AdminIcon } from "@/components/admin/admin-icon";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";

export function AdminCampaignCard() {
  return (
    <section aria-labelledby="campaign-entry-title" className="relative overflow-hidden rounded-2xl border border-violet-200/70 bg-gradient-to-br from-[#101a35] via-[#111936] to-[#25184a] p-6 text-white shadow-xl shadow-violet-950/10 sm:p-7">
      <div className="absolute -right-16 -top-20 size-56 rounded-full bg-violet-500/15 blur-3xl" />
      <div className="relative"><div className="flex items-center justify-between gap-4"><span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-violet-200"><AdminIcon name="sparkles" className="size-5" /></span><AdminStatusBadge label="Preview" tone="demo" inverse /></div><p className="mt-6 text-[10px] font-bold uppercase tracking-[0.16em] text-violet-300">Intelligence workspace</p><h2 id="campaign-entry-title" className="mt-2 text-xl font-bold tracking-tight">AI Campaign Studio</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">Design consent-aware audiences and creative workflows without exposing raw customer data or SQL access.</p><div className="mt-6 flex flex-wrap gap-2 text-[11px] text-slate-400">{["Tenant scoped", "Aggregate-first", "Approval ready", "Audit ready"].map((item) => <span key={item} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">{item}</span>)}</div><Link href="/command/campaigns" className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">Open studio preview <AdminIcon name="arrow" className="size-4" /></Link></div>
    </section>
  );
}
