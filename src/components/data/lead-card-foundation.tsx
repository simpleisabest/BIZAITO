const leadFields = [
  "업체명",
  "업종",
  "지역",
  "홈페이지",
  "데이터 출처",
  "최근 확인일",
  "디지털 활동",
  "적합 상품",
  "Fit Score",
  "Opportunity",
  "저장",
] as const;

export function LeadCardFoundation() {
  return (
    <section className="interactive-card rounded-3xl border border-primary/15 bg-white p-6 shadow-sm sm:p-8" aria-labelledby="lead-card-foundation-heading">
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-primary">LEAD CARD FOUNDATION</p>
          <h2 className="mt-2 text-2xl font-bold text-foreground" id="lead-card-foundation-heading">실제 Data 연결을 위한 결과 구조</h2>
          <p className="mt-3 text-sm leading-6 text-text-secondary">현재 업체나 분석 결과를 표시하지 않습니다. 출처가 확인된 데이터가 연결되면 다음 Field를 권한과 Provenance에 맞게 구성합니다.</p>
        </div>
        <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-5">
          <div className="flex flex-wrap gap-2" aria-label="향후 Lead Card 표시 항목">
            {leadFields.map((field) => (
              <span className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-semibold text-text-secondary" key={field}>{field}</span>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-text-muted">Fit Score, Opportunity와 저장은 각각 실제 Engine·회원권한·DB가 준비되기 전까지 비활성 상태입니다.</p>
        </div>
      </div>
    </section>
  );
}
