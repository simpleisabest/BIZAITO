const steps = [["01", "상품 등록", "Foundation"], ["02", "고객 조건 분석", "준비 중"], ["03", "잠재고객 탐색", "준비 중"], ["04", "고객 저장", "준비 중"], ["05", "Funnel", "Roadmap"], ["06", "Sales", "Roadmap"]] as const;

export function DataBusinessFlow() {
  return (
    <section className="rounded-3xl border border-primary/15 bg-[linear-gradient(135deg,#ffffff_0%,#f7f8ff_100%)] p-6 shadow-sm sm:p-8" aria-labelledby="data-flow-heading">
      <p className="text-xs font-bold tracking-[0.14em] text-primary">DISCOVERY TO ACTION</p><h2 className="mt-2 text-2xl font-bold text-foreground" id="data-flow-heading">목록을 찾는 데서 끝나지 않습니다.</h2>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-text-secondary">상품과 고객을 연결하고 다음 영업 행동까지 이어지는 Business Data를 지향합니다.</p>
      <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">{steps.map(([number, label, status]) => <li className="rounded-2xl border border-border bg-white p-4" key={number}><span className="text-xs font-bold text-primary">{number}</span><strong className="mt-2 block text-sm text-foreground">{label}</strong><span className="mt-3 inline-flex rounded-full bg-surface px-2 py-1 text-[0.6875rem] font-semibold text-text-muted">{status}</span></li>)}</ol>
    </section>
  );
}
