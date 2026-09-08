import { AdminIcon } from "@/components/admin/admin-icon";

export function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <header className="mb-6"><p className="text-xs font-black tracking-[.16em] text-violet-600">{eyebrow}</p><h1 className="mt-2 text-2xl font-black tracking-[-.04em] sm:text-3xl">{title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">{description}</p></header>;
}

export function EmptyPanel({ title, description, icon = "overview" }: { title: string; description: string; icon?: "overview" | "members" | "centers" | "payments" | "settlements" | "campaigns" | "settings" }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="grid size-11 place-items-center rounded-xl bg-violet-50 text-violet-700"><AdminIcon name={icon} className="size-5" /></div><h2 className="mt-4 font-black">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{description}</p><div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm font-semibold text-slate-400">센터 귀속 데이터가 없습니다.</div></section>;
}

export function FoundationTable({ columns }: { columns: readonly string[] }) {
  return <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="min-w-[760px] w-full text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr>{columns.map((column) => <th className="px-4 py-3 font-bold" key={column}>{column}</th>)}</tr></thead><tbody><tr><td colSpan={columns.length} className="px-4 py-14 text-center text-slate-400">현재 센터에 연결된 데이터가 없습니다.</td></tr></tbody></table></div>;
}

export function SearchBar({ label = "검색" }: { label?: string }) {
  return <div className="mb-4 flex flex-col gap-2 sm:flex-row"><label className="relative flex-1"><span className="sr-only">{label}</span><AdminIcon name="search" className="absolute left-3 top-3 size-5 text-slate-400" /><input disabled placeholder={`${label} — 조회 foundation`} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm disabled:cursor-not-allowed" /></label><button disabled className="min-h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-500 disabled:cursor-not-allowed">필터</button></div>;
}
