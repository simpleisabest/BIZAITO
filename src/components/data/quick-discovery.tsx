const discoveryItems = [
  { label: "지역별 사업체", status: "Data Source 연결 후 제공", advanced: false },
  { label: "업종별 사업체", status: "Data Source 연결 후 제공", advanced: false },
  { label: "내 상품과 맞는 고객", status: "Matching Roadmap", advanced: true },
  { label: "새로운 비즈니스 기회", status: "Opportunity Roadmap", advanced: true },
] as const;

export function QuickDiscovery() {
  return (
    <section aria-labelledby="quick-discovery-heading">
      <div className="flex items-end justify-between gap-4">
        <div><p className="text-xs font-bold tracking-[0.14em] text-primary">QUICK DISCOVERY</p><h2 className="mt-2 text-2xl font-bold text-foreground" id="quick-discovery-heading">어떤 기준으로 탐색할까요?</h2></div>
        <span className="hidden text-xs text-text-muted sm:block">현재는 구조만 준비되어 있습니다.</span>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {discoveryItems.map((item) => (
          <article className="rounded-2xl border border-border bg-white p-5 shadow-sm" key={item.label}>
            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${item.advanced ? "bg-purple-50 text-purple-700" : "bg-blue-50 text-blue-700"}`}>{item.advanced ? "ROADMAP" : "FOUNDATION"}</span>
            <h3 className="mt-4 font-bold text-foreground">{item.label}</h3><p className="mt-2 text-xs leading-5 text-text-muted">{item.status}</p>
          </article>
        ))}
      </div>
      <p className="mt-4 text-xs leading-5 text-text-muted">향후 탐색 축: 지역 · 업종 · 기업유형 · 사업단계 · 디지털활동 · 필요서비스 · 상품적합성. 실제 Field가 준비된 축만 활성화합니다.</p>
    </section>
  );
}
