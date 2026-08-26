import Link from "next/link";

const actions = [
  { description: "AI 도구 탐색", href: "/tools", label: "TOOLS 찾기", tone: "text-blue-700 bg-blue-50 border-blue-200" },
  { description: "AI 비즈니스 학습", href: "/academy", label: "ACADEMY 둘러보기", tone: "text-purple-700 bg-purple-50 border-purple-200" },
  { description: "전문가 탐색", href: "/pro", label: "PRO 찾기", tone: "text-violet-700 bg-violet-50 border-violet-200" },
  { description: "공개 프로젝트 탐색", href: "/projects", label: "PROJECTS 찾기", tone: "text-orange-700 bg-orange-50 border-orange-200" },
] as const;

export function QuickActions() {
  return (
    <section aria-labelledby="quick-actions-heading">
      <h2 className="text-xl font-bold text-foreground" id="quick-actions-heading">Quick Action</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {actions.map((action) => (
          <Link
            aria-label={`${action.label}: ${action.description}`}
            className="interactive-card group rounded-2xl border border-border bg-white p-4 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            href={action.href}
            key={action.href}
          >
            <span aria-hidden="true" className={`inline-flex size-9 items-center justify-center rounded-xl border ${action.tone}`}>↗</span>
            <strong className="mt-3 block text-sm text-foreground">{action.label}</strong>
            <span className="mt-1 block text-xs text-text-secondary">{action.description}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
