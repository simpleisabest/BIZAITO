import { DashboardEmptyState } from "./dashboard-empty-state";

export function OpportunityPanel() {
  return (
    <section aria-labelledby="opportunity-heading" className="interactive-card rounded-2xl border border-orange-200/70 bg-white p-5 shadow-sm sm:p-6">
      <p className="text-xs font-bold tracking-[0.12em] text-orange-700">OPPORTUNITY</p>
      <h2 className="mt-2 text-xl font-bold text-foreground" id="opportunity-heading">나에게 맞는 기회</h2>
      <div className="mt-4">
        <DashboardEmptyState
          actionHref="/academy"
          actionLabel="ACADEMY 둘러보기"
          description="Opportunity Engine이 연결되기 전에는 개인화 또는 AI 추천을 생성하지 않습니다."
          title="아직 개인화된 기회가 없습니다."
        />
      </div>
    </section>
  );
}
