import Link from "next/link";

import { UnifiedWorkspaceOverview } from "@/components/my/unified-workspace-overview";

export default function UnifiedWorkspacePreviewPage() {
  return <main className="min-h-dvh bg-slate-50 px-4 py-8 sm:px-6 lg:px-8"><div className="mx-auto max-w-[1520px]"><header className="mb-6 rounded-3xl bg-slate-950 p-6 text-white"><p className="text-xs font-black tracking-[.15em] text-amber-300">SYNTHETIC LOCAL PREVIEW · NO AUTHORITY</p><h1 className="mt-2 text-3xl font-black">Multi-Role Unified Workspace</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">Layout, empty state와 Context inventory만 검증합니다. 실제 Role, membership, assignment, 고객, 매출 또는 정산 DATA가 아닙니다.</p></header><UnifiedWorkspaceOverview centers={[]} today={{ todayCount: 0, followUp: 0, incompleteTasks: 0, notifications: 0 }} /><div className="mt-6 flex flex-wrap gap-3"><Link href="/center-preview/admin" className="inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-5 text-sm font-black text-white">Center Admin Preview</Link><Link href="/login?next=/my" className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-black text-slate-700">실제 회원 Workspace 로그인</Link></div></div></main>;
}
