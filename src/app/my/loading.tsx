export default function MyWorkspaceLoading() {
  return <div className="px-4 py-7 sm:px-6 lg:px-8"><div role="status" aria-label="통합 업무공간 불러오는 중" className="mx-auto max-w-[1520px] space-y-4"><div className="h-44 animate-pulse rounded-3xl bg-slate-200" /><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-2xl bg-slate-200" />)}</div><p className="text-sm font-bold text-slate-500">권한과 업무 Context를 확인하고 있습니다.</p></div></div>;
}
