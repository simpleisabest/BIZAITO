export type AdminStatusTone = "active" | "warning" | "critical" | "unknown" | "coming_soon" | "demo";

const tones: Record<AdminStatusTone, string> = {
  active: "border-emerald-300 bg-emerald-50 text-emerald-700",
  warning: "border-amber-300 bg-amber-50 text-amber-700",
  critical: "border-rose-300 bg-rose-50 text-rose-700",
  unknown: "border-slate-300 bg-slate-100 text-slate-600",
  coming_soon: "border-violet-300 bg-violet-50 text-violet-700",
  demo: "border-blue-300 bg-blue-50 text-blue-700",
};

const inverseTones: Record<AdminStatusTone, string> = {
  active: "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
  warning: "border-amber-400/25 bg-amber-400/10 text-amber-200",
  critical: "border-rose-400/25 bg-rose-400/10 text-rose-200",
  unknown: "border-slate-500/40 bg-slate-500/15 text-slate-300",
  coming_soon: "border-violet-400/25 bg-violet-400/10 text-violet-200",
  demo: "border-blue-400/25 bg-blue-400/10 text-blue-200",
};

export function AdminStatusBadge({ label, tone = "unknown", inverse = false }: { label: string; tone?: AdminStatusTone; inverse?: boolean }) {
  return (
    <span className={`inline-flex w-fit items-center rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${inverse ? inverseTones[tone] : tones[tone]}`}>
      {label}
    </span>
  );
}
