const ecosystemSteps = [
  {
    name: "NEWS",
    description: "전 세계 AI 뉴스 · SaaS 비교",
    phase: "RADAR",
    accent: "bg-[#0ea5e9]",
    badge: "bg-[#e0f2fe] text-[#0369a1]",
  },
  {
    name: "TOOLS",
    description: "AI 도구 발견과 비교",
    phase: "AI",
    accent: "bg-primary",
    badge: "bg-primary-soft text-primary",
  },
  {
    name: "ACADEMY",
    description: "클라우드템 · AI 바이브 코딩",
    phase: "SKILL",
    accent: "bg-secondary",
    badge: "bg-secondary-soft text-secondary",
  },
  {
    name: "PRO",
    description: "전문가 등록과 매칭",
    phase: "PROFESSIONAL",
    accent: "bg-[#8b5cf6]",
    badge: "bg-[#f5f3ff] text-[#7c3aed]",
  },
  {
    name: "MARKET",
    description: "SaaS 등록 · AI 상세페이지 · 판매",
    phase: "BUSINESS",
    accent: "bg-[#f97316]",
    badge: "bg-[#fff7ed] text-[#c2410c]",
  },
] as const;

export function HeroEcosystemVisual() {
  return (
    <figure
      aria-labelledby="ecosystem-visual-title"
      className="relative mx-auto w-full max-w-xl overflow-hidden rounded-3xl border border-border bg-white p-5 shadow-lg sm:p-6 lg:max-w-none"
    >
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-20 size-56 rounded-full bg-secondary-soft opacity-70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -left-20 size-56 rounded-full bg-primary-soft opacity-80 blur-3xl"
      />

      <figcaption className="relative flex items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-primary">BIZAITO ECOSYSTEM</p>
          <h2 id="ecosystem-visual-title" className="mt-1.5 text-lg font-bold text-foreground">
            뉴스에서 판매까지 한 흐름
          </h2>
        </div>
        <span className="rounded-full bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-text-secondary">
          AI → BUSINESS
        </span>
      </figcaption>

      <ol className="relative mt-5 space-y-2.5" aria-label="BIZAITO 서비스 흐름">
        <span
          aria-hidden="true"
          className="absolute bottom-7 left-[1.1875rem] top-7 w-px bg-gradient-to-b from-[#0ea5e9] via-primary to-[#f97316]"
        />
        {ecosystemSteps.map((step, index) => (
          <li
            key={step.name}
            className="interactive-card group relative flex min-h-14 items-center gap-3 rounded-xl border border-border bg-white/90 px-3 py-2.5 shadow-sm sm:px-4"
          >
            <span
              aria-hidden="true"
              className={`interactive-icon relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ring-4 ring-white ${step.accent}`}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold tracking-wide text-foreground">
                {step.name}
              </span>
              <span className="mt-0.5 block text-xs text-text-secondary sm:text-sm">
                {step.description}
              </span>
            </span>
            <span
              className={`hidden shrink-0 rounded-full px-2.5 py-1 text-[0.6875rem] font-bold tracking-wide sm:inline-flex ${step.badge}`}
            >
              {step.phase}
            </span>
          </li>
        ))}
      </ol>

      <div className="relative mt-5 flex items-center justify-between rounded-xl bg-foreground px-4 py-3 text-white">
        <span className="text-xs font-semibold tracking-wide text-white/70">FROM AI</span>
        <span
          aria-hidden="true"
          className="mx-3 h-px flex-1 bg-gradient-to-r from-[#0ea5e9] via-secondary to-[#f97316]"
        />
        <span className="text-xs font-bold tracking-wide">TO BUSINESS</span>
      </div>
    </figure>
  );
}
