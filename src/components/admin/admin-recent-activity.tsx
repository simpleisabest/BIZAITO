import { AdminIcon } from "@/components/admin/admin-icon";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";

export type AdminActivity = Readonly<{ id: string; time: string; actor: string; action: string; resource: string; center: string | null; status: string }>;

export function AdminRecentActivity({ activities = [] }: { activities?: readonly AdminActivity[] }) {
  return (
    <section aria-labelledby="recent-activity-title" className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,.03)]">
      <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6"><div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-600">Operations</p><h2 id="recent-activity-title" className="mt-1 text-lg font-bold tracking-tight">Recent activity</h2><p className="mt-1 text-xs text-slate-500">Prepared for the append-only admin audit stream.</p></div><AdminStatusBadge label="Not connected" /></header>
      {activities.length === 0 ? <div className="grid min-h-56 place-items-center p-6 text-center"><div><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-400"><AdminIcon name="security" className="size-5" /></span><p className="mt-4 text-sm font-semibold text-slate-700">No activity source connected</p><p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">Events will appear only after a reviewed, permission-scoped read path is available.</p></div></div> : <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-xs"><thead className="sticky top-0 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400"><tr>{["Time", "Actor", "Action", "Resource", "Center", "Status"].map((heading) => <th className="px-5 py-3 font-semibold" key={heading}>{heading}</th>)}</tr></thead><tbody>{activities.map((activity) => <tr key={activity.id} className="border-t border-slate-100 hover:bg-slate-50"><td className="px-5 py-4">{activity.time}</td><td className="px-5 py-4">{activity.actor}</td><td className="px-5 py-4">{activity.action}</td><td className="px-5 py-4">{activity.resource}</td><td className="px-5 py-4">{activity.center ?? "HQ"}</td><td className="px-5 py-4">{activity.status}</td></tr>)}</tbody></table></div>}
    </section>
  );
}

