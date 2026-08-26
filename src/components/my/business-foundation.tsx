import { DashboardEmptyState } from "./dashboard-empty-state";

export function BusinessFoundation() {
  return (
    <section aria-labelledby="business-foundation-heading" className="interactive-card rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <p className="text-xs font-bold tracking-[0.12em] text-text-muted">BUSINESS &amp; DOCUMENTS</p>
      <h2 className="mt-2 text-xl font-bold text-foreground" id="business-foundation-heading">거래와 문서</h2>
      <div className="mt-4">
        <DashboardEmptyState
          description="구매, 판매, 계약, 결제, 정산, 증빙 및 온라인 인증서는 각 기능이 실제 연결된 이후 역할과 권한에 맞게 표시됩니다."
          title="현재 연결된 거래 또는 문서가 없습니다."
        />
      </div>
    </section>
  );
}
