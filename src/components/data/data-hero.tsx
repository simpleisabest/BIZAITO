import { Container } from "@/components/ui";
import { BizaitoWordmark } from "@/components/brand/bizaito-wordmark";
import { ProductDiscoveryInput } from "./product-discovery-input";

const flowNodes = [
  { label: "DATA", detail: "권리와 출처가 확인된 데이터", tone: "border-blue-200 bg-blue-50 text-blue-700" },
  { label: "MATCH", detail: "상품과 고객 조건 연결", tone: "border-purple-200 bg-purple-50 text-purple-700" },
  { label: "SALES", detail: "다음 Business Action", tone: "border-orange-200 bg-orange-50 text-orange-700" },
] as const;

export function DataHero() {
  return (
    <section className="py-10 sm:py-14 lg:py-16" aria-labelledby="data-hero-heading">
      <Container>
        <div className="grid items-center gap-9 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div>
            <div className="flex items-center gap-2"><BizaitoWordmark size="sm"/><span className="text-sm font-bold tracking-[0.18em] text-primary">DATA</span></div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl" id="data-hero-heading">누구에게 무엇을 팔고 싶으십니까?</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-text-secondary sm:text-lg">상품과 서비스를 입력하면 BIZAITO가 고객과 시장을 탐색하는 과정을 도와드립니다.</p>
            <ProductDiscoveryInput />
          </div>
          <div className="interactive-card relative overflow-hidden rounded-3xl border border-primary/15 bg-white p-6 shadow-[0_20px_52px_rgba(37,99,235,0.1)] sm:p-7" aria-label="DATA에서 Business Action까지의 개념적 흐름">
            <div aria-hidden="true" className="absolute -right-12 -top-12 size-36 rounded-full bg-purple-100/60 blur-3xl" />
            <p className="relative text-xs font-bold tracking-[0.14em] text-text-muted">BUSINESS INTELLIGENCE FLOW</p>
            <div className="relative mt-5 space-y-3">
              {flowNodes.map((node, index) => (
                <div className="flex items-center gap-3" key={node.label}>
                  <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl border text-xs font-bold ${node.tone}`}>{node.label}</span>
                  <div className="min-w-0 flex-1 rounded-2xl border border-border bg-surface p-3">
                    <p className="text-sm font-bold text-foreground">{node.detail}</p>
                    <p className="mt-1 text-xs text-text-muted">{index === 0 ? "Foundation" : "후속 Phase · 준비 중"}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="relative mt-5 text-xs leading-5 text-text-muted">실제 고객, Score 또는 매출을 표현한 Dashboard가 아닌 제품 흐름 Visual입니다.</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
