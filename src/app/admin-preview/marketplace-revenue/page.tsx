const sections = [
  ["Revenue Policies", "정책 버전과 100% 검증 상태"],
  ["Creator Rates", "20–70%, 10% 단위 전략"],
  ["Partner Rates", "상품별 승인 범위"],
  ["Center Policies", "HQ 직접판매와 센터판매 분리"],
  ["Transactions", "변경 불가 거래 Snapshot"],
  ["Settlements", "조회 전용 · 지급 비활성"],
  ["Refund Adjustments", "취소·회수·상계 증거"],
] as const;

const metrics = ["Top Products", "Top Creators", "Top Partners", "Conversion", "Refund", "Revenue"];

export default function MarketplaceRevenueAdminPreview() {
  return <main className="mx-auto w-full min-w-0 max-w-7xl space-y-5 px-4 py-8 sm:px-6"><header className="rounded-3xl border border-violet-100 bg-white p-6"><p className="text-[10px] font-black tracking-[.16em] text-violet-700">MARKETPLACE REVENUE</p><h1 className="mt-2 text-2xl font-black">정책·거래·정산 통제 Foundation</h1><p className="mt-2 text-sm leading-6 text-slate-500">실제 원격 데이터와 권한 경계가 연결되기 전에는 모든 수치와 금융 실행을 비활성화합니다.</p></header><section className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">{metrics.map((metric) => <article key={metric} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4"><p className="text-xs font-black text-slate-500">{metric}</p><strong className="mt-3 block text-lg">데이터 부족</strong></article>)}</section><section className="grid min-w-0 gap-4 lg:grid-cols-2">{sections.map(([title, description]) => <article key={title} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-black tracking-[.12em] text-violet-700">{title}</p><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p><button disabled className="mt-4 min-h-11 w-full rounded-xl bg-slate-200 text-sm font-black text-slate-500">연결 전 · 비활성</button></article>)}</section></main>;
}
