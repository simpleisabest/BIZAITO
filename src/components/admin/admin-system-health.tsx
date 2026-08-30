import { AdminIcon } from "@/components/admin/admin-icon";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";

const services = [
  {name:"서버 상태",status:"데모 정상",tone:"active" as const,icon:"overview" as const,color:"bg-emerald-100 text-emerald-600"},
  {name:"데이터베이스",status:"연결 안 됨",tone:"unknown" as const,icon:"data" as const,color:"bg-rose-100 text-rose-600"},
  {name:"외부 서비스",status:"데모",tone:"demo" as const,icon:"campaigns" as const,color:"bg-cyan-100 text-cyan-600"},
  {name:"보안 상태",status:"데모 정상",tone:"active" as const,icon:"security" as const,color:"bg-green-100 text-green-600"},
] as const;

export function AdminSystemHealth() {
  return <section aria-labelledby="system-health-title" className="h-full rounded-3xl border border-slate-200/70 bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,.04)] sm:p-6"><header><p className="text-[10px] font-black tracking-[.12em] text-emerald-600">SYSTEM STATUS</p><h2 id="system-health-title" className="mt-1 text-xl font-black">시스템 상태</h2><p className="mt-1 break-keep text-xs leading-5 text-slate-500">실시간 상태 API는 연결되어 있지 않습니다.</p></header><ul className="mt-5 space-y-2">{services.map((service) => <li key={service.name} className="flex min-h-14 items-center gap-3 rounded-2xl bg-slate-50/70 p-3"><span className={`grid size-9 shrink-0 place-items-center rounded-full ${service.color}`}><AdminIcon name={service.icon} className="size-4" /></span><span className="flex-1 break-keep text-xs font-bold text-slate-700">{service.name}</span><AdminStatusBadge label={service.status} tone={service.tone} /></li>)}</ul><p className="mt-4 text-[10px] leading-5 text-slate-400">백업·Migration 상태도 실제 연결 전에는 정상으로 표시하지 않습니다.</p></section>;
}
