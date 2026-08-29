import { AdminBusinessOverview } from "@/components/admin/admin-business-overview";
import { AdminCampaignCard } from "@/components/admin/admin-campaign-card";
import { AdminCenterOverview } from "@/components/admin/admin-center-overview";
import { AdminIcon } from "@/components/admin/admin-icon";
import { AdminKpiCard } from "@/components/admin/admin-kpi-card";
import { AdminRecentActivity } from "@/components/admin/admin-recent-activity";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { AdminSystemHealth } from "@/components/admin/admin-system-health";

const kpis = [
  { label: "Total Members", icon: "members", supportingText: "Member metrics require a reviewed aggregate query." },
  { label: "Active Members", icon: "members", supportingText: "Account-state aggregation is not connected." },
  { label: "Centers", icon: "centers", supportingText: "Center domain schema is not available." },
  { label: "Revenue", icon: "payments", supportingText: "Finance reporting is not connected." },
  { label: "DATA Records", icon: "data", supportingText: "Pipeline metrics are not connected." },
  { label: "Active Campaigns", icon: "campaigns", supportingText: "Campaign execution is not implemented." },
  { label: "Review Queue", icon: "moderation", supportingText: "Moderation backend is not connected." },
  { label: "Security Alerts", icon: "security", supportingText: "Security event stream is not connected." },
] as const;

export default function AdminPage() {
  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <section aria-labelledby="command-center-title" className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white px-5 py-6 shadow-[0_1px_2px_rgba(15,23,42,.03)] sm:px-7 sm:py-7 xl:px-9">
        <div className="absolute inset-y-0 right-0 hidden w-1/3 bg-[radial-gradient(circle_at_center,rgba(109,74,255,.1),transparent_65%)] lg:block" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div><div className="flex flex-wrap items-center gap-2"><span className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">Enterprise operations</span><AdminStatusBadge label="Foundation" tone="demo" /></div><h2 id="command-center-title" className="mt-3 text-2xl font-bold tracking-[-0.035em] text-slate-950 sm:text-3xl">BIZAITO Control Center</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Monitor, manage and grow the entire BIZAITO ecosystem.</p></div>
          <div className="flex flex-wrap gap-2"><button type="button" disabled className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-500 disabled:cursor-not-allowed"><span>Last 30 days</span><AdminIcon name="chevron" className="size-3 rotate-180" /></button><button type="button" disabled title="No live data connection" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-400 disabled:cursor-not-allowed"><AdminIcon name="refresh" className="size-4" />Refresh</button><button type="button" disabled title="Operational actions are not connected" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-950 px-4 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-55"><AdminIcon name="sparkles" className="size-4" />Quick action</button></div>
        </div>
      </section>
      <section aria-labelledby="kpi-title" className="mt-6"><div className="mb-3 flex items-center justify-between"><h2 id="kpi-title" className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Executive signals</h2><p className="text-[11px] text-slate-400">No production metrics connected</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{kpis.map((kpi) => <AdminKpiCard key={kpi.label} {...kpi} />)}</div></section>
      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]"><AdminBusinessOverview /><AdminSystemHealth /></div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(20rem,.85fr)]"><AdminRecentActivity /><AdminCampaignCard /></div>
      <div className="mt-6"><AdminCenterOverview /></div>
    </div>
  );
}
